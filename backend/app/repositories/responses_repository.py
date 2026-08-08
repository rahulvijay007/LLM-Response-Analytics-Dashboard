from sqlalchemy import func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models import LlmEngine, LlmResponse, Prompt
from app.schemas.responses import RecentResponseItem, RecentResponsesPage


async def get_recent_responses(
    session: AsyncSession,
    brand_id: int,
    limit: int,
    offset: int,
    search: str | None = None,
) -> RecentResponsesPage:
    base_filters = [
        LlmResponse.target_brand_id == brand_id,
        LlmResponse.mentioned.is_(True),
    ]

    joined = (
        select(LlmResponse, LlmEngine.engine_name, Prompt.query_text)
        .join(LlmEngine, LlmEngine.id == LlmResponse.engine_id)
        .join(Prompt, Prompt.id == LlmResponse.prompt_id)
        .where(*base_filters)
    )
    count_stmt = (
        select(func.count())
        .select_from(LlmResponse)
        .join(Prompt, Prompt.id == LlmResponse.prompt_id)
        .where(*base_filters)
    )

    if search:
        pattern = f"%{search}%"
        search_clause = or_(
            Prompt.query_text.ilike(pattern),
            LlmResponse.raw_response_snippet.ilike(pattern),
        )
        joined = joined.where(search_clause)
        count_stmt = count_stmt.join(
            LlmEngine, LlmEngine.id == LlmResponse.engine_id
        ).where(search_clause)

    total = (await session.execute(count_stmt)).scalar_one()

    joined = joined.order_by(LlmResponse.timestamp.desc()).limit(limit).offset(offset)
    rows = (await session.execute(joined)).all()

    items = [
        RecentResponseItem(
            id=response.id,
            timestamp=response.timestamp,
            engine_name=engine_name,
            prompt_text=query_text,
            raw_response_snippet=response.raw_response_snippet,
            sentiment_score=response.sentiment_score,
            position_in_text=response.position_in_text,
            competitor_mentions=response.competitor_mentions,
        )
        for response, engine_name, query_text in rows
    ]

    return RecentResponsesPage(items=items, total=total, limit=limit, offset=offset)
