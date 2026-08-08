from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.db import get_db
from app.core.timeframe import DEFAULT_TIMEFRAME, parse_timeframe_days
from app.repositories import metrics_repository
from app.schemas.metrics import (
    MentionsOverTimeResponse,
    OverviewMetrics,
    SentimentDistributionResponse,
)

router = APIRouter(prefix="/api/v1/metrics", tags=["metrics"])


@router.get("/overview", response_model=OverviewMetrics)
async def get_overview(
    brand_id: int = Query(..., description="ID of the tracked brand"),
    timeframe: str = Query(DEFAULT_TIMEFRAME, description="e.g. 30d, 90d, 180d"),
    db: AsyncSession = Depends(get_db),
) -> OverviewMetrics:
    days = parse_timeframe_days(timeframe)
    return await metrics_repository.get_overview(db, brand_id, days)


@router.get("/mentions-over-time", response_model=MentionsOverTimeResponse)
async def get_mentions_over_time(
    brand_id: int = Query(..., description="ID of the tracked brand"),
    timeframe: str = Query(DEFAULT_TIMEFRAME, description="e.g. 30d, 90d, 180d"),
    db: AsyncSession = Depends(get_db),
) -> MentionsOverTimeResponse:
    days = parse_timeframe_days(timeframe)
    points = await metrics_repository.get_mentions_over_time(db, brand_id, days)
    return MentionsOverTimeResponse(points=points)


@router.get("/sentiment-distribution", response_model=SentimentDistributionResponse)
async def get_sentiment_distribution(
    brand_id: int = Query(..., description="ID of the tracked brand"),
    timeframe: str = Query(DEFAULT_TIMEFRAME, description="e.g. 30d, 90d, 180d"),
    db: AsyncSession = Depends(get_db),
) -> SentimentDistributionResponse:
    days = parse_timeframe_days(timeframe)
    buckets = await metrics_repository.get_sentiment_distribution(db, brand_id, days)
    return SentimentDistributionResponse(buckets=buckets)
