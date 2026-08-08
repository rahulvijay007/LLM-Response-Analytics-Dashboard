"use client";

import { useMemo } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { MentionsOverTimePoint } from "@/types/api";

// Fixed engine -> categorical slot order (never cycled/reassigned by filters).
const ENGINE_COLORS: Record<string, string> = {
  "GPT-4o": "var(--series-1)",
  "Claude 3.5": "var(--series-2)",
  Perplexity: "var(--series-3)",
  Gemini: "var(--series-4)",
};
const ENGINE_ORDER = ["GPT-4o", "Claude 3.5", "Perplexity", "Gemini"];

interface ChartRow {
  date: string;
  [engine: string]: string | number;
}

function pivot(points: MentionsOverTimePoint[]): ChartRow[] {
  const byDate = new Map<string, ChartRow>();
  for (const p of points) {
    const row = byDate.get(p.date) ?? { date: p.date };
    row[p.engine_name] = p.mentions;
    byDate.set(p.date, row);
  }
  return Array.from(byDate.values()).sort((a, b) => a.date.localeCompare(b.date));
}

function formatDateTick(value: string) {
  const d = new Date(value);
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

interface LegendPayloadItem {
  value?: string;
  color?: string;
}

// Custom legend: a colored dot carries identity, text always stays in the
// neutral secondary-ink token (never the series color) per the dataviz rules.
function ChartLegend({ payload }: { payload?: LegendPayloadItem[] }) {
  if (!payload?.length) return null;
  return (
    <div className="mb-2 flex flex-wrap items-center justify-center gap-4">
      {payload.map((entry) => (
        <div key={entry.value} className="flex items-center gap-1.5 text-xs">
          <span
            className="inline-block size-2 rounded-full"
            style={{ backgroundColor: entry.color }}
          />
          <span className="text-[var(--text-secondary)]">{entry.value}</span>
        </div>
      ))}
    </div>
  );
}

interface TooltipPayloadItem {
  dataKey?: string | number;
  value?: number;
  color?: string;
}

function ChartTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: TooltipPayloadItem[];
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-md border border-[var(--border)] bg-[var(--surface-raised)] px-3 py-2 text-xs shadow-sm">
      <div className="mb-1 font-medium text-[var(--text-primary)]">
        {label ? new Date(label).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" }) : ""}
      </div>
      {payload
        .filter((p) => (p.value ?? 0) > 0)
        .map((p) => (
          <div key={String(p.dataKey)} className="flex items-center gap-2 text-[var(--text-secondary)]">
            <span
              className="inline-block size-2 rounded-full"
              style={{ backgroundColor: p.color }}
            />
            <span>{p.dataKey}</span>
            <span className="ml-auto tabular-nums font-medium text-[var(--text-primary)]">
              {p.value}
            </span>
          </div>
        ))}
    </div>
  );
}

export function MentionsOverTimeChart({ points }: { points: MentionsOverTimePoint[] }) {
  const data = useMemo(() => pivot(points), [points]);
  const enginesPresent = useMemo(
    () => ENGINE_ORDER.filter((e) => points.some((p) => p.engine_name === e)),
    [points]
  );

  if (data.length === 0) {
    return (
      <div className="flex h-72 items-center justify-center text-sm text-[var(--text-muted)]">
        No mention data for this period.
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={288}>
      <AreaChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
        <CartesianGrid stroke="var(--gridline)" strokeDasharray="0" vertical={false} />
        <XAxis
          dataKey="date"
          tickFormatter={formatDateTick}
          stroke="var(--baseline)"
          tick={{ fill: "var(--text-muted)", fontSize: 12 }}
          tickLine={false}
          axisLine={{ stroke: "var(--baseline)" }}
          minTickGap={32}
        />
        <YAxis
          allowDecimals={false}
          stroke="var(--baseline)"
          tick={{ fill: "var(--text-muted)", fontSize: 12 }}
          tickLine={false}
          axisLine={false}
          width={32}
        />
        <Tooltip content={<ChartTooltip />} />
        <Legend verticalAlign="top" height={32} content={<ChartLegend />} />
        {enginesPresent.map((engine) => (
          <Area
            key={engine}
            type="monotone"
            dataKey={engine}
            name={engine}
            stroke={ENGINE_COLORS[engine]}
            fill={ENGINE_COLORS[engine]}
            fillOpacity={0.1}
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4, strokeWidth: 2, stroke: "var(--surface)" }}
            connectNulls
            isAnimationActive={false}
          />
        ))}
      </AreaChart>
    </ResponsiveContainer>
  );
}
