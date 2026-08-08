import { ArrowDown, ArrowUp, type LucideIcon } from "lucide-react";

interface KpiCardProps {
  label: string;
  value: string;
  icon: LucideIcon;
  /** Signed percentage change vs. the prior period, e.g. -8.3 or 12.4. */
  deltaPct?: number | null;
  /** Whether an increase in this metric is good (default true). */
  upIsGood?: boolean;
  /** Optional pre-colored value (used for sentiment's -1..1 color coding) instead of a delta. */
  valueClassName?: string;
  subtext?: string;
}

export function KpiCard({
  label,
  value,
  icon: Icon,
  deltaPct,
  upIsGood = true,
  valueClassName,
  subtext,
}: KpiCardProps) {
  const hasDelta = deltaPct !== undefined && deltaPct !== null;
  const isUp = hasDelta && deltaPct! > 0;
  const isFlat = hasDelta && deltaPct === 0;
  const isGoodDirection = hasDelta && (isUp ? upIsGood : !isUp && !isFlat ? !upIsGood : true);

  return (
    <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-[var(--text-secondary)]">{label}</span>
        <Icon className="size-4 text-[var(--text-muted)]" strokeWidth={2} />
      </div>

      <div
        className={`mt-2 text-2xl font-semibold tabular-nums ${
          valueClassName ?? "text-[var(--text-primary)]"
        }`}
        style={{ fontVariantNumeric: "proportional-nums" }}
      >
        {value}
      </div>

      {hasDelta && (
        <div className="mt-2 flex items-center gap-1 text-sm">
          {isFlat ? (
            <span className="text-[var(--text-muted)]">No change</span>
          ) : (
            <>
              {isUp ? (
                <ArrowUp
                  className={`size-3.5 ${
                    isGoodDirection ? "text-[var(--status-good)]" : "text-[var(--status-critical)]"
                  }`}
                  strokeWidth={2.5}
                />
              ) : (
                <ArrowDown
                  className={`size-3.5 ${
                    isGoodDirection ? "text-[var(--status-good)]" : "text-[var(--status-critical)]"
                  }`}
                  strokeWidth={2.5}
                />
              )}
              <span
                className={
                  isGoodDirection ? "text-[var(--status-good)]" : "text-[var(--status-critical)]"
                }
              >
                {Math.abs(deltaPct!).toFixed(1)}%
              </span>
              <span className="text-[var(--text-muted)]">vs. prior period</span>
            </>
          )}
        </div>
      )}

      {subtext && !hasDelta && (
        <div className="mt-2 text-sm text-[var(--text-muted)]">{subtext}</div>
      )}
    </div>
  );
}
