"use client";

import { useState } from "react";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { Search, ChevronLeft, ChevronRight } from "lucide-react";
import { getRecentResponses } from "@/lib/api";
import { useFilters } from "@/context/FiltersContext";

const PAGE_SIZE = 8;

function sentimentBadge(score: number) {
  if (score > 0.2) {
    return (
      <span className="inline-flex items-center rounded-full bg-[var(--status-good-bg)] px-2 py-0.5 text-xs font-medium text-[var(--status-good)]">
        Positive
      </span>
    );
  }
  if (score < -0.2) {
    return (
      <span className="inline-flex items-center rounded-full bg-[var(--status-critical-bg)] px-2 py-0.5 text-xs font-medium text-[var(--status-critical)]">
        Negative
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-full bg-[var(--page)] px-2 py-0.5 text-xs font-medium text-[var(--text-secondary)]">
      Neutral
    </span>
  );
}

export function RecentResponsesTable() {
  const { brandId } = useFilters();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);

  const { data, isLoading, isError } = useQuery({
    queryKey: ["recent-responses", brandId, page, search],
    queryFn: () =>
      getRecentResponses(brandId!, {
        limit: PAGE_SIZE,
        offset: page * PAGE_SIZE,
        search: search || undefined,
      }),
    enabled: brandId !== null,
    placeholderData: keepPreviousData,
  });

  const totalPages = data ? Math.max(1, Math.ceil(data.total / PAGE_SIZE)) : 1;

  return (
    <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)]">
      <div className="flex items-center justify-between gap-4 border-b border-[var(--border)] p-4">
        <h3 className="text-sm font-semibold text-[var(--text-primary)]">
          Recent AI Responses
        </h3>
        <div className="relative">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            type="text"
            placeholder="Search prompt or snippet…"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(0);
            }}
            className="w-64 rounded-md border border-[var(--border)] bg-[var(--surface-raised)] py-1.5 pl-8 pr-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--series-1)]/40"
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[var(--border)] text-left text-xs text-[var(--text-muted)]">
              <th className="px-4 py-2.5 font-medium">Date</th>
              <th className="px-4 py-2.5 font-medium">Engine</th>
              <th className="px-4 py-2.5 font-medium">Prompt</th>
              <th className="px-4 py-2.5 font-medium">Snippet</th>
              <th className="px-4 py-2.5 font-medium">Sentiment</th>
            </tr>
          </thead>
          <tbody>
            {isLoading && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-[var(--text-muted)]">
                  Loading…
                </td>
              </tr>
            )}
            {isError && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-[var(--status-critical)]">
                  Failed to load responses.
                </td>
              </tr>
            )}
            {!isLoading && data?.items.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-[var(--text-muted)]">
                  No matching responses.
                </td>
              </tr>
            )}
            {data?.items.map((item) => (
              <tr
                key={item.id}
                className="border-b border-[var(--border)] last:border-0 hover:bg-[var(--page)]/60"
              >
                <td className="whitespace-nowrap px-4 py-3 tabular-nums text-[var(--text-secondary)]">
                  {new Date(item.timestamp).toLocaleDateString(undefined, {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-[var(--text-primary)]">
                  {item.engine_name}
                </td>
                <td className="max-w-64 px-4 py-3 text-[var(--text-secondary)]">
                  <span className="line-clamp-2">{item.prompt_text}</span>
                </td>
                <td className="max-w-80 px-4 py-3 text-[var(--text-secondary)]">
                  <span className="line-clamp-2">{item.raw_response_snippet}</span>
                </td>
                <td className="whitespace-nowrap px-4 py-3">
                  {sentimentBadge(item.sentiment_score)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between gap-4 border-t border-[var(--border)] px-4 py-3 text-xs text-[var(--text-muted)]">
        <span>
          {data ? `${data.total.toLocaleString()} total response${data.total === 1 ? "" : "s"}` : ""}
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            disabled={page === 0}
            className="flex size-7 items-center justify-center rounded-md border border-[var(--border)] text-[var(--text-secondary)] disabled:opacity-40"
          >
            <ChevronLeft className="size-4" />
          </button>
          <span className="tabular-nums">
            Page {page + 1} of {totalPages}
          </span>
          <button
            type="button"
            onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
            disabled={page >= totalPages - 1}
            className="flex size-7 items-center justify-center rounded-md border border-[var(--border)] text-[var(--text-secondary)] disabled:opacity-40"
          >
            <ChevronRight className="size-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
