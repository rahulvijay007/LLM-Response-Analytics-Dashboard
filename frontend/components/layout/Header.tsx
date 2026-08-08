"use client";

import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { ChevronDown, CalendarRange } from "lucide-react";
import { getBrands } from "@/lib/api";
import { useFilters } from "@/context/FiltersContext";
import type { Timeframe } from "@/types/api";

const TIMEFRAME_OPTIONS: { value: Timeframe; label: string }[] = [
  { value: "7d", label: "Last 7 days" },
  { value: "30d", label: "Last 30 days" },
  { value: "90d", label: "Last 90 days" },
  { value: "180d", label: "Last 6 months" },
];

export function Header() {
  const { brandId, setBrandId, timeframe, setTimeframe } = useFilters();

  const { data: brands } = useQuery({
    queryKey: ["brands"],
    queryFn: getBrands,
  });

  // Default to the first brand once the list loads.
  useEffect(() => {
    if (brandId === null && brands && brands.length > 0) {
      setBrandId(brands[0].id);
    }
  }, [brandId, brands, setBrandId]);

  return (
    <header className="flex h-16 items-center justify-between gap-4 border-b border-[var(--border)] bg-[var(--surface)] px-6">
      <div>
        <h1 className="text-sm font-semibold text-[var(--text-primary)]">Dashboard</h1>
        <p className="text-xs text-[var(--text-muted)]">
          AI engine mentions, sentiment, and share of voice
        </p>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative">
          <select
            aria-label="Date range"
            value={timeframe}
            onChange={(e) => setTimeframe(e.target.value as Timeframe)}
            className="appearance-none rounded-md border border-[var(--border)] bg-[var(--surface-raised)] py-2 pl-9 pr-8 text-sm text-[var(--text-primary)] cursor-pointer focus:outline-none focus:ring-2 focus:ring-[var(--series-1)]/40"
          >
            {TIMEFRAME_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <CalendarRange className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 size-4 text-[var(--text-muted)]" />
          <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 size-4 text-[var(--text-muted)]" />
        </div>

        <div className="relative">
          <select
            aria-label="Brand"
            value={brandId ?? ""}
            onChange={(e) => setBrandId(Number(e.target.value))}
            className="appearance-none rounded-md border border-[var(--border)] bg-[var(--surface-raised)] py-2 pl-3 pr-8 text-sm font-medium text-[var(--text-primary)] cursor-pointer focus:outline-none focus:ring-2 focus:ring-[var(--series-1)]/40"
          >
            {!brands?.length && <option value="">Loading…</option>}
            {brands?.map((brand) => (
              <option key={brand.id} value={brand.id}>
                {brand.name}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 size-4 text-[var(--text-muted)]" />
        </div>
      </div>
    </header>
  );
}
