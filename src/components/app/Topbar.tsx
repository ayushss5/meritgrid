"use client";

import { useState } from "react";
import { Menu, Search, ChevronDown, Bell, Plus, Check } from "lucide-react";
import { useStore } from "@/lib/store";
import { TRACK_LABELS } from "@/lib/types";
import { Avatar } from "@/components/ui/Misc";
import { LinkButton } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

export function Topbar({ onMenu }: { onMenu: () => void }) {
  const { roles, activeRole, setActiveRoleId } = useStore();
  const [roleOpen, setRoleOpen] = useState(false);

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-line bg-surface/85 px-4 backdrop-blur-sm sm:px-6">
      <button className="text-muted lg:hidden" onClick={onMenu} aria-label="Open menu">
        <Menu className="h-5 w-5" />
      </button>

      {/* Role switcher */}
      <div className="relative">
        <button
          onClick={() => setRoleOpen((o) => !o)}
          onBlur={() => setTimeout(() => setRoleOpen(false), 150)}
          className="flex items-center gap-2 rounded-lg border border-line bg-surface px-3 py-2 text-sm hover:bg-subtle"
        >
          <span className="text-muted">Scoring role:</span>
          <span className="font-medium text-ink">{activeRole.title}</span>
          <ChevronDown className="h-4 w-4 text-muted" />
        </button>
        {roleOpen && (
          <div className="absolute left-0 top-12 z-30 w-72 rounded-xl border border-line bg-surface p-1.5 shadow-lift">
            <p className="px-2 py-1.5 text-xs font-medium uppercase tracking-wide text-muted">
              Switch active scoring model
            </p>
            {roles.map((r) => (
              <button
                key={r.id}
                onMouseDown={() => setActiveRoleId(r.id)}
                className={cn(
                  "flex w-full items-center justify-between rounded-lg px-2 py-2 text-left text-sm hover:bg-subtle",
                  r.id === activeRole.id && "bg-subtle",
                )}
              >
                <span>
                  <span className="block font-medium text-ink">{r.title}</span>
                  <span className="block text-xs text-muted">
                    {TRACK_LABELS[r.track]} · {r.model.factors.length} factors
                  </span>
                </span>
                {r.id === activeRole.id && <Check className="h-4 w-4 text-accent" />}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Search */}
      <div className="relative ml-1 hidden flex-1 md:block">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
        <input
          placeholder="Search candidates, skills, colleges…"
          className="h-9 w-full max-w-md rounded-lg border border-line bg-bg pl-9 pr-3 text-sm text-ink placeholder:text-muted focus:border-accent focus:bg-surface focus:outline-none focus:ring-2 focus:ring-accent/20"
        />
      </div>

      <div className="ml-auto flex items-center gap-2">
        <LinkButton href="/roles/new" size="sm" className="hidden sm:inline-flex">
          <Plus className="h-4 w-4" />
          New role
        </LinkButton>
        <button className="relative rounded-lg p-2 text-muted hover:bg-subtle hover:text-ink" aria-label="Notifications">
          <Bell className="h-[18px] w-[18px]" />
          <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-accent" />
        </button>
        <div className="flex items-center gap-2 pl-1">
          <Avatar name="Riya Kapoor" size={32} />
          <div className="hidden text-left lg:block">
            <p className="text-sm font-medium leading-tight text-ink">Riya Kapoor</p>
            <p className="text-xs leading-tight text-muted">Talent Lead · Northwind</p>
          </div>
        </div>
      </div>
    </header>
  );
}
