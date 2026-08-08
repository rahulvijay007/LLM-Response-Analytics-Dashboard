"use client";

import { useQuery } from "@tanstack/react-query";
import { MessagesSquare, Gauge, PieChart as PieChartIcon } from "lucide-react";
import { getMentionsOverTime, getOverview, getSentimentDistribution } from "@/lib/api";
import { useFilters } from "@/context/FiltersContext";
import { KpiCard } from "@/components/dashboard/KpiCard";
import { MentionsOverTimeChart } from "@/components/dashboard/MentionsOverTimeChart";
import { SentimentDonutChart } from "@/components/dashboard/SentimentDonutChart";
import { RecentResponsesTable } from "@/components/dashboard/RecentResponsesTable";

function sentimentColor(score: number | null): string {
  if (score === null) return "text-[var(--text-primary)]";
  if (score > 0.2) return "text-[var(--status-good)]";
  if (score < -0.2) return "text-[var(--status-critical)]";
  return "text-[var(--text-secondary)]";
}

export default function DashboardPage() {
  const { brandId, timeframe } = useFilters();
  const enabled = brandId !== null;

  const overviewQuery = useQuery({
    queryKey: ["overview", brandId, timeframe],
    queryFn: () => getOverview(brandId!, timeframe),
    enabled,
  });

  const mentionsQuery = useQuery({
    queryKey: ["mentions-over-time", brandId, timeframe],
    queryFn: () => getMentionsOverTime(brandId!, timeframe),
    enabled,
  });

  const sentimentQuery = useQuery({
    queryKey: ["sentiment-distribution", brandId, timeframe],
    queryFn: () => getSentimentDistribution(brandId!, timeframe),
    enabled,
  });

  const overview = overviewQuery.data;

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6">
      {/* KPI cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <KpiCard
          label="Total AI Mentions"
          value={overview ? overview.total_mentions.toLocaleString() : "—"}
          icon={MessagesSquare}
          deltaPct={overview?.mentions_mom_change_pct ?? null}
          upIsGood
        />
        <KpiCard
          label="Average Sentiment"
          value={overview?.average_sentiment != null ? overview.average_sentiment.toFixed(2) : "—"}
          icon={Gauge}
          valueClassName={sentimentColor(overview?.average_sentiment ?? null)}
          subtext="Scale: -1.00 to 1.00"
        />
        <KpiCard
          label="Share of Voice"
          value={
            overview?.share_of_voice_pct != null
              ? `${overview.share_of_voice_pct.toFixed(1)}%`
              : "—"
          }
          icon={PieChartIcon}
          subtext="vs. tracked competitors"
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5 lg:col-span-2">
          <h3 className="mb-1 text-sm font-semibold text-[var(--text-primary)]">
            Mentions by Engine
          </h3>
          <p className="mb-3 text-xs text-[var(--text-muted)]">
            Daily mention volume across tracked AI engines
          </p>
          {mentionsQuery.data && (
            <MentionsOverTimeChart points={mentionsQuery.data.points} />
          )}
        </div>

        <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5">
          <h3 className="mb-1 text-sm font-semibold text-[var(--text-primary)]">
            Sentiment Breakdown
          </h3>
          <p className="mb-3 text-xs text-[var(--text-muted)]">
            Positive vs. neutral vs. negative mentions
          </p>
          {sentimentQuery.data && (
            <SentimentDonutChart buckets={sentimentQuery.data.buckets} />
          )}
        </div>
      </div>

      {/* Recent responses table */}
      <RecentResponsesTable />
    </div>
  );
}
