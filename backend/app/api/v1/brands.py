from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.db import get_db
from app.models import Brand
from app.schemas.brand import BrandOut

router = APIRouter(prefix="/api/v1/brands", tags=["brands"])


@router.get("", response_model=list[BrandOut])
async def list_brands(db: AsyncSession = Depends(get_db)) -> list[Brand]:
    result = await db.execute(select(Brand).order_by(Brand.id))
    return list(result.scalars().all())
