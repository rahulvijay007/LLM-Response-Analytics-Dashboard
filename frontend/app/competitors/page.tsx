import { Users } from "lucide-react";

export default function CompetitorsPage() {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-2 text-center">
      <Users className="size-8 text-[var(--text-muted)]" />
      <h2 className="text-lg font-semibold text-[var(--text-primary)]">Competitors</h2>
      <p className="max-w-sm text-sm text-[var(--text-muted)]">
        Competitor tracking and head-to-head comparisons are coming soon.
      </p>
    </div>
  );
}
