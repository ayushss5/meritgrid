"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  Briefcase,
  GitCompareArrows,
  BarChart3,
  Settings,
  ShieldCheck,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/Logo";
import { useStore } from "@/lib/store";

const NAV = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/candidates", label: "Candidates", icon: Users },
  { href: "/roles/new", label: "Roles & scoring", icon: Briefcase },
  { href: "/compare", label: "Compare", icon: GitCompareArrows },
  { href: "/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function Sidebar({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const pathname = usePathname();
  const { compareIds, shortlist } = useStore();

  const counts: Record<string, number> = {
    "/compare": compareIds.length,
    "/candidates": shortlist.length,
  };

  return (
    <>
      {open && (
        <div className="fixed inset-0 z-30 bg-ink/30 lg:hidden" onClick={onClose} />
      )}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-line bg-surface transition-transform lg:static lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex h-16 items-center justify-between border-b border-line px-5">
          <Logo href="/dashboard" />
          <button className="text-muted lg:hidden" onClick={onClose} aria-label="Close menu">
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-3">
          {NAV.map((item) => {
            const active = pathname === item.href || (item.href !== "/roles/new" && pathname.startsWith(item.href));
            const count = counts[item.href];
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={cn(
                  "group flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-accent-soft text-accent-hover"
                    : "text-ink-soft hover:bg-subtle hover:text-ink",
                )}
              >
                <item.icon className={cn("h-[18px] w-[18px]", active ? "text-accent" : "text-muted group-hover:text-ink-soft")} />
                <span className="flex-1">{item.label}</span>
                {count ? (
                  <span className="rounded-full bg-accent px-1.5 py-0.5 text-[11px] font-semibold text-white">
                    {count}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-line p-3">
          <div className="rounded-lg bg-subtle p-3">
            <div className="flex items-center gap-2 text-sm font-medium text-ink">
              <ShieldCheck className="h-4 w-4 text-success" />
              Fair hiring active
            </div>
            <p className="mt-1 text-xs leading-relaxed text-muted">
              Ranking uses only recruiter-selected, role-relevant criteria. Sensitive personal
              attributes are never scored.
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}
