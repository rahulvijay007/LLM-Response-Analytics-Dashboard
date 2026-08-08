from datetime import datetime

from pydantic import BaseModel


class RecentResponseItem(BaseModel):
    id: int
    timestamp: datetime
    engine_name: str
    prompt_text: str
    raw_response_snippet: str
    sentiment_score: float
    position_in_text: int
    competitor_mentions: dict


class RecentResponsesPage(BaseModel):
    items: list[RecentResponseItem]
    total: int
    limit: int
    offset: int
