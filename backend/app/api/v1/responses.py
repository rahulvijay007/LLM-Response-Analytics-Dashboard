from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.db import get_db
from app.repositories import responses_repository
from app.schemas.responses import RecentResponsesPage

router = APIRouter(prefix="/api/v1/responses", tags=["responses"])


@router.get("/recent", response_model=RecentResponsesPage)
async def get_recent_responses(
    brand_id: int = Query(..., description="ID of the tracked brand"),
    limit: int = Query(20, ge=1, le=100),
    offset: int = Query(0, ge=0),
    search: str | None = Query(None, description="Filter by prompt or snippet text"),
    db: AsyncSession = Depends(get_db),
) -> RecentResponsesPage:
    return await responses_repository.get_recent_responses(
        db, brand_id, limit, offset, search
    )
