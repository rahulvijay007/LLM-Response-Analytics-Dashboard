"use client";

import { useMemo } from "react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import type { SentimentBucket } from "@/types/api";

const BUCKET_COLORS: Record<string, string> = {
  Positive: "var(--status-good)",
  Neutral: "var(--text-muted)",
  Negative: "var(--status-critical)",
};

interface TooltipPayloadItem {
  name?: string;
  value?: number;
  payload?: { fill?: string };
}

function DonutTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: TooltipPayloadItem[];
}) {
  if (!active || !payload?.length) return null;
  const item = payload[0];
  return (
    <div className="rounded-md border border-[var(--border)] bg-[var(--surface-raised)] px-3 py-2 text-xs shadow-sm">
      <div className="flex items-center gap-2 text-[var(--text-secondary)]">
        <span
          className="inline-block size-2 rounded-full"
          style={{ backgroundColor: item.payload?.fill }}
        />
        <span>{item.name}</span>
        <span className="ml-auto tabular-nums font-medium text-[var(--text-primary)]">
          {item.value}
        </span>
      </div>
    </div>
  );
}

export function SentimentDonutChart({ buckets }: { buckets: SentimentBucket[] }) {
  const total = useMemo(() => buckets.reduce((sum, b) => sum + b.count, 0), [buckets]);

  if (total === 0) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-[var(--text-muted)]">
        No mentions to score for this period.
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center">
      <div className="relative h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={buckets}
              dataKey="count"
              nameKey="label"
              innerRadius="65%"
              outerRadius="90%"
              paddingAngle={2}
              cornerRadius={4}
              stroke="var(--surface)"
              strokeWidth={2}
            >
              {buckets.map((b) => (
                <Cell key={b.label} fill={BUCKET_COLORS[b.label]} />
              ))}
            </Pie>
            <Tooltip content={<DonutTooltip />} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-semibold text-[var(--text-primary)] tabular-nums">
            {total}
          </span>
          <span className="text-xs text-[var(--text-muted)]">mentions</span>
        </div>
      </div>

      <div className="mt-2 flex flex-wrap justify-center gap-4">
        {buckets.map((b) => (
          <div key={b.label} className="flex items-center gap-1.5 text-xs">
            <span
              className="inline-block size-2.5 rounded-full"
              style={{ backgroundColor: BUCKET_COLORS[b.label] }}
            />
            <span className="text-[var(--text-secondary)]">{b.label}</span>
            <span className="text-[var(--text-muted)] tabular-nums">
              ({total > 0 ? Math.round((b.count / total) * 100) : 0}%)
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
