import type {
  Brand,
  MentionsOverTimeResponse,
  OverviewMetrics,
  RecentResponsesPage,
  SentimentDistributionResponse,
  Timeframe,
} from "@/types/api";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

async function fetchJson<T>(path: string): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`);
  if (!res.ok) {
    throw new Error(`Request to ${path} failed: ${res.status} ${res.statusText}`);
  }
  return res.json() as Promise<T>;
}

export function getBrands(): Promise<Brand[]> {
  return fetchJson<Brand[]>("/api/v1/brands");
}

export function getOverview(
  brandId: number,
  timeframe: Timeframe
): Promise<OverviewMetrics> {
  return fetchJson<OverviewMetrics>(
    `/api/v1/metrics/overview?brand_id=${brandId}&timeframe=${timeframe}`
  );
}

export function getMentionsOverTime(
  brandId: number,
  timeframe: Timeframe
): Promise<MentionsOverTimeResponse> {
  return fetchJson<MentionsOverTimeResponse>(
    `/api/v1/metrics/mentions-over-time?brand_id=${brandId}&timeframe=${timeframe}`
  );
}

export function getSentimentDistribution(
  brandId: number,
  timeframe: Timeframe
): Promise<SentimentDistributionResponse> {
  return fetchJson<SentimentDistributionResponse>(
    `/api/v1/metrics/sentiment-distribution?brand_id=${brandId}&timeframe=${timeframe}`
  );
}

export function getRecentResponses(
  brandId: number,
  opts: { limit?: number; offset?: number; search?: string } = {}
): Promise<RecentResponsesPage> {
  const params = new URLSearchParams({ brand_id: String(brandId) });
  if (opts.limit) params.set("limit", String(opts.limit));
  if (opts.offset) params.set("offset", String(opts.offset));
  if (opts.search) params.set("search", opts.search);
  return fetchJson<RecentResponsesPage>(`/api/v1/responses/recent?${params.toString()}`);
}
