from datetime import datetime, timedelta, timezone

from sqlalchemy import case, func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models import LlmEngine, LlmResponse
from app.schemas.metrics import (
    MentionsOverTimePoint,
    OverviewMetrics,
    SentimentBucket,
)


def _period_bounds(days: int) -> tuple[datetime, datetime, datetime]:
    """Return (previous_period_start, current_period_start, now) for MoM comparisons."""
    now = datetime.now(timezone.utc)
    current_start = now - timedelta(days=days)
    previous_start = current_start - timedelta(days=days)
    return previous_start, current_start, now


async def get_overview(
    session: AsyncSession, brand_id: int, days: int
) -> OverviewMetrics:
    previous_start, current_start, now = _period_bounds(days)

    # Current-period aggregate: total responses, total mentions, avg sentiment
    # of mentioned rows. Share of voice is computed separately below.
    current_stmt = select(
        func.count().label("total_responses"),
        func.count().filter(LlmResponse.mentioned.is_(True)).label("total_mentions"),
        func.avg(case((LlmResponse.mentioned.is_(True), LlmResponse.sentiment_score))).label(
            "avg_sentiment"
        ),
    ).where(
        LlmResponse.target_brand_id == brand_id,
        LlmResponse.timestamp >= current_start,
        LlmResponse.timestamp <= now,
    )
    current_row = (await session.execute(current_stmt)).one()

    previous_stmt = select(
        func.count().filter(LlmResponse.mentioned.is_(True)).label("total_mentions"),
    ).where(
        LlmResponse.target_brand_id == brand_id,
        LlmResponse.timestamp >= previous_start,
        LlmResponse.timestamp < current_start,
    )
    previous_mentions = (await session.execute(previous_stmt)).scalar_one()

    total_mentions = current_row.total_mentions or 0
    total_responses = current_row.total_responses or 0
    avg_sentiment = (
        float(current_row.avg_sentiment) if current_row.avg_sentiment is not None else None
    )

    mom_change_pct: float | None
    if previous_mentions:
        mom_change_pct = ((total_mentions - previous_mentions) / previous_mentions) * 100
    else:
        mom_change_pct = None

    share_of_voice_pct = await _get_share_of_voice(session, brand_id, current_start, now)

    return OverviewMetrics(
        total_mentions=total_mentions,
        total_responses=total_responses,
        mentions_mom_change_pct=(
            round(mom_change_pct, 1) if mom_change_pct is not None else None
        ),
        average_sentiment=round(avg_sentiment, 3) if avg_sentiment is not None else None,
        share_of_voice_pct=(
            round(share_of_voice_pct, 1) if share_of_voice_pct is not None else None
        ),
    )


async def _get_share_of_voice(
    session: AsyncSession, brand_id: int, start: datetime, end: datetime
) -> float | None:
    """Share of voice = target brand mentions / (target mentions + competitor mentions)."""
    rows = (
        await session.execute(
            select(LlmResponse.mentioned, LlmResponse.competitor_mentions).where(
                LlmResponse.target_brand_id == brand_id,
                LlmResponse.timestamp >= start,
                LlmResponse.timestamp <= end,
            )
        )
    ).all()

    target_mentions = 0
    competitor_mentions = 0
    for mentioned, comp_json in rows:
        if mentioned:
            target_mentions += 1
        if comp_json:
            competitor_mentions += sum(1 for v in comp_json.values() if v)

    denom = target_mentions + competitor_mentions
    if denom == 0:
        return None
    return (target_mentions / denom) * 100


async def get_mentions_over_time(
    session: AsyncSession, brand_id: int, days: int
) -> list[MentionsOverTimePoint]:
    _, current_start, now = _period_bounds(days)

    day_bucket = func.date_trunc("day", LlmResponse.timestamp).label("day")
    stmt = (
        select(day_bucket, LlmEngine.engine_name, func.count().label("mentions"))
        .join(LlmEngine, LlmEngine.id == LlmResponse.engine_id)
        .where(
            LlmResponse.target_brand_id == brand_id,
            LlmResponse.mentioned.is_(True),
            LlmResponse.timestamp >= current_start,
            LlmResponse.timestamp <= now,
        )
        .group_by(day_bucket, LlmEngine.engine_name)
        .order_by(day_bucket)
    )
    rows = (await session.execute(stmt)).all()

    return [
        MentionsOverTimePoint(
            date=day.date().isoformat(),
            engine_name=engine_name,
            mentions=mentions,
        )
        for day, engine_name, mentions in rows
    ]


async def get_sentiment_distribution(
    session: AsyncSession, brand_id: int, days: int
) -> list[SentimentBucket]:
    _, current_start, now = _period_bounds(days)

    bucket_expr = case(
        (LlmResponse.sentiment_score > 0.2, "Positive"),
        (LlmResponse.sentiment_score < -0.2, "Negative"),
        else_="Neutral",
    ).label("bucket")

    stmt = (
        select(bucket_expr, func.count().label("count"))
        .where(
            LlmResponse.target_brand_id == brand_id,
            LlmResponse.mentioned.is_(True),
            LlmResponse.timestamp >= current_start,
            LlmResponse.timestamp <= now,
        )
        .group_by(bucket_expr)
    )
    rows = (await session.execute(stmt)).all()
    counts = {label: count for label, count in rows}

    return [
        SentimentBucket(label=label, count=counts.get(label, 0))
        for label in ("Positive", "Neutral", "Negative")
    ]
