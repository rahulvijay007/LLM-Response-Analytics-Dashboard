export interface Brand {
  id: number;
  name: string;
  industry: string;
}

export interface OverviewMetrics {
  total_mentions: number;
  total_responses: number;
  mentions_mom_change_pct: number | null;
  average_sentiment: number | null;
  share_of_voice_pct: number | null;
}

export interface MentionsOverTimePoint {
  date: string;
  engine_name: string;
  mentions: number;
}

export interface MentionsOverTimeResponse {
  points: MentionsOverTimePoint[];
}

export interface SentimentBucket {
  label: "Positive" | "Neutral" | "Negative";
  count: number;
}

export interface SentimentDistributionResponse {
  buckets: SentimentBucket[];
}

export interface RecentResponseItem {
  id: number;
  timestamp: string;
  engine_name: string;
  prompt_text: string;
  raw_response_snippet: string;
  sentiment_score: number;
  position_in_text: number;
  competitor_mentions: Record<string, boolean>;
}

export interface RecentResponsesPage {
  items: RecentResponseItem[];
  total: number;
  limit: number;
  offset: number;
}

export type Timeframe = "7d" | "30d" | "90d" | "180d";
