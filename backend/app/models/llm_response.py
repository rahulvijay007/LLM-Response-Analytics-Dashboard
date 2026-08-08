from datetime import datetime

from sqlalchemy import Boolean, DateTime, Float, ForeignKey, Integer, Text
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column
from sqlalchemy.sql import func

from app.core.db import Base


class LlmResponse(Base):
    __tablename__ = "llm_responses"

    id: Mapped[int] = mapped_column(primary_key=True)
    timestamp: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), index=True
    )

    engine_id: Mapped[int] = mapped_column(
        ForeignKey("llm_engines.id", ondelete="CASCADE"), index=True
    )
    prompt_id: Mapped[int] = mapped_column(
        ForeignKey("prompts.id", ondelete="CASCADE"), index=True
    )
    target_brand_id: Mapped[int] = mapped_column(
        ForeignKey("brands.id", ondelete="CASCADE"), index=True
    )

    mentioned: Mapped[bool] = mapped_column(Boolean, default=False, index=True)
    sentiment_score: Mapped[float] = mapped_column(Float)
    position_in_text: Mapped[int] = mapped_column(Integer)
    competitor_mentions: Mapped[dict] = mapped_column(JSONB, default=dict)
    raw_response_snippet: Mapped[str] = mapped_column(Text)
