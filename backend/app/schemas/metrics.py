from pydantic import BaseModel


class OverviewMetrics(BaseModel):
    total_mentions: int
    total_responses: int
    mentions_mom_change_pct: float | None
    average_sentiment: float | None
    share_of_voice_pct: float | None


class MentionsOverTimePoint(BaseModel):
    date: str
    engine_name: str
    mentions: int


class MentionsOverTimeResponse(BaseModel):
    points: list[MentionsOverTimePoint]


class SentimentBucket(BaseModel):
    label: str  # "Positive" | "Neutral" | "Negative"
    count: int


class SentimentDistributionResponse(BaseModel):
    buckets: list[SentimentBucket]
