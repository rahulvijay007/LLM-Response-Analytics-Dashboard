"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, MessageSquareText, Users, Settings, Sparkles } from "lucide-react";

const NAV_ITEMS = [
  { href: "/", label: "Dashboard", icon: BarChart3 },
  { href: "/prompts", label: "Prompts", icon: MessageSquareText },
  { href: "/competitors", label: "Competitors", icon: Users },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden md:flex w-60 shrink-0 flex-col border-r border-[var(--border)] bg-[var(--surface)]">
      <div className="flex items-center gap-2 px-5 h-16 border-b border-[var(--border)]">
        <Sparkles className="size-5 text-[var(--series-1)]" strokeWidth={2} />
        <span className="font-semibold text-[var(--text-primary)] tracking-tight">
          GEO Analytics
        </span>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                active
                  ? "bg-[var(--series-1)]/10 text-[var(--series-1)]"
                  : "text-[var(--text-secondary)] hover:bg-[var(--page)] hover:text-[var(--text-primary)]"
              }`}
            >
              <Icon className="size-4" strokeWidth={2} />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="px-5 py-4 border-t border-[var(--border)] text-xs text-[var(--text-muted)]">
        Tracking Generative Engine Optimization
      </div>
    </aside>
  );
}
