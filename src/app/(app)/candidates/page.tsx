"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  Filter,
  X,
  ShieldCheck,
  Search as SearchIcon,
  RotateCcw,
  GitCompareArrows,
  Users,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { CANDIDATES } from "@/lib/candidates";
import { rankCandidates } from "@/lib/scoring";
import { PageHeader, PageBody } from "@/components/app/PageHeader";
import { CandidateCard } from "@/components/candidate/CandidateCard";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Label, Select, Slider, Toggle } from "@/components/ui/Field";
import { EmptyState } from "@/components/ui/Misc";
import { inr } from "@/lib/utils";

const ALL_SKILLS = Array.from(
  new Set(CANDIDATES.flatMap((c) => c.skills.map((s) => s.name))),
).sort();

const ALL_CITIES = Array.from(new Set(CANDIDATES.map((c) => c.location))).sort();

type Sort = "fit" | "cgpa" | "experience" | "stipend";

const DEFAULTS = {
  search: "",
  skills: [] as string[],
  minCgpa: 0,
  workMode: "Any",
  city: "Any",
  immediate: false,
  verifiedOnly: false,
  liveProject: false,
  maxStipend: 50000,
  sort: "fit" as Sort,
};

export default function CandidatesPage() {
  const { activeRole, compareIds, clearCompare } = useStore();
  const [f, setF] = useState(DEFAULTS);
  const [showFilters, setShowFilters] = useState(false);

  const set = <K extends keyof typeof DEFAULTS>(k: K, v: (typeof DEFAULTS)[K]) =>
    setF((prev) => ({ ...prev, [k]: v }));

  const toggleSkill = (s: string) =>
    setF((prev) => ({
      ...prev,
      skills: prev.skills.includes(s) ? prev.skills.filter((x) => x !== s) : [...prev.skills, s],
    }));

  const ranked = useMemo(() => rankCandidates(CANDIDATES, activeRole), [activeRole]);

  const filtered = useMemo(() => {
    let list = ranked.filter((r) => {
      const c = r.candidate;
      if (f.search) {
        const q = f.search.toLowerCase();
        const hay = `${c.name} ${c.headline} ${c.education.college} ${c.skills.map((s) => s.name).join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (f.skills.length && !f.skills.every((s) => c.skills.some((cs) => cs.name === s))) return false;
      if (c.education.cgpa < f.minCgpa) return false;
      if (f.workMode !== "Any" && c.workMode !== f.workMode && c.workMode !== "Flexible") return false;
      if (f.city !== "Any" && c.location !== f.city) return false;
      if (f.immediate && !/immediate/i.test(c.availability)) return false;
      if (f.verifiedOnly && c.reliability.verifiedDocs < 80) return false;
      if (f.liveProject && !c.projects.some((p) => p.live)) return false;
      if (c.expectedStipend > f.maxStipend) return false;
      return true;
    });

    if (f.sort === "cgpa") list = [...list].sort((a, b) => b.candidate.education.cgpa - a.candidate.education.cgpa);
    if (f.sort === "stipend") list = [...list].sort((a, b) => a.candidate.expectedStipend - b.candidate.expectedStipend);
    if (f.sort === "experience")
      list = [...list].sort(
        (a, b) =>
          b.candidate.experience.reduce((s, e) => s + e.durationMonths, 0) -
          a.candidate.experience.reduce((s, e) => s + e.durationMonths, 0),
      );
    return list;
  }, [ranked, f]);

  const activeFilterCount =
    (f.search ? 1 : 0) +
    f.skills.length +
    (f.minCgpa > 0 ? 1 : 0) +
    (f.workMode !== "Any" ? 1 : 0) +
    (f.city !== "Any" ? 1 : 0) +
    (f.immediate ? 1 : 0) +
    (f.verifiedOnly ? 1 : 0) +
    (f.liveProject ? 1 : 0) +
    (f.maxStipend < 50000 ? 1 : 0);

  const filters = (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold text-ink">Filters</p>
        <button
          onClick={() => setF(DEFAULTS)}
          className="inline-flex items-center gap-1 text-xs font-medium text-muted hover:text-ink"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Reset
        </button>
      </div>

      <div>
        <Label className="mb-1.5">Search</Label>
        <div className="relative">
          <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            value={f.search}
            onChange={(e) => set("search", e.target.value)}
            placeholder="Name, skill, college…"
            className="h-9 w-full rounded-lg border border-line bg-surface pl-9 pr-3 text-sm focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
          />
        </div>
      </div>

      <div>
        <Label className="mb-2">Skills</Label>
        <div className="flex flex-wrap gap-1.5">
          {ALL_SKILLS.map((s) => (
            <button
              key={s}
              onClick={() => toggleSkill(s)}
              className={`rounded-full border px-2.5 py-1 text-xs font-medium transition-colors ${
                f.skills.includes(s)
                  ? "border-accent bg-accent-soft text-accent-hover"
                  : "border-line bg-surface text-ink-soft hover:bg-subtle"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div>
        <Label className="mb-2">
          Minimum CGPA <span className="font-normal text-muted">· {f.minCgpa.toFixed(1)}</span>
        </Label>
        <Slider value={f.minCgpa} onChange={(v) => set("minCgpa", v)} min={0} max={10} step={0.1} />
      </div>

      <div>
        <Label className="mb-2">
          Max expected stipend <span className="font-normal text-muted">· {inr(f.maxStipend)}/mo</span>
        </Label>
        <Slider value={f.maxStipend} onChange={(v) => set("maxStipend", v)} min={15000} max={50000} step={1000} />
      </div>

      <div className="grid grid-cols-1 gap-3">
        <div>
          <Label className="mb-1.5">Work mode</Label>
          <Select value={f.workMode} onChange={(e) => set("workMode", e.target.value)}>
            {["Any", "Remote", "Hybrid", "On-site"].map((m) => (
              <option key={m}>{m}</option>
            ))}
          </Select>
        </div>
        <div>
          <Label className="mb-1.5">Location</Label>
          <Select value={f.city} onChange={(e) => set("city", e.target.value)}>
            <option>Any</option>
            {ALL_CITIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </Select>
        </div>
      </div>

      <div className="space-y-3 border-t border-line pt-4">
        <div className="flex items-center justify-between">
          <Label>Available immediately</Label>
          <Toggle checked={f.immediate} onChange={(v) => set("immediate", v)} />
        </div>
        <div className="flex items-center justify-between">
          <Label>Verified documents</Label>
          <Toggle checked={f.verifiedOnly} onChange={(v) => set("verifiedOnly", v)} />
        </div>
        <div className="flex items-center justify-between">
          <Label>Has a live project</Label>
          <Toggle checked={f.liveProject} onChange={(v) => set("liveProject", v)} />
        </div>
      </div>

      <div className="rounded-lg bg-subtle p-3 text-xs text-muted">
        <ShieldCheck className="mb-1 h-4 w-4 text-success" />
        Filters narrow the pool. Ranking within results still uses only your role&apos;s weighted, role-relevant criteria.
      </div>
    </div>
  );

  return (
    <>
      <PageHeader
        title="Candidate discovery"
        description={`Ranked against “${activeRole.title}”. ${filtered.length} of ${ranked.length} candidates match your filters.`}
        actions={
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-2 rounded-lg border border-line bg-surface px-3 py-2 text-sm">
              <span className="text-muted">Sort</span>
              <select
                value={f.sort}
                onChange={(e) => set("sort", e.target.value as Sort)}
                className="bg-transparent font-medium text-ink focus:outline-none"
              >
                <option value="fit">Fit score</option>
                <option value="cgpa">CGPA</option>
                <option value="experience">Experience</option>
                <option value="stipend">Lowest stipend</option>
              </select>
            </div>
            <Button variant="outline" size="md" className="lg:hidden" onClick={() => setShowFilters(true)}>
              <Filter className="h-4 w-4" />
              Filters{activeFilterCount ? ` (${activeFilterCount})` : ""}
            </Button>
          </div>
        }
      />

      <PageBody>
        <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
          {/* Desktop filters */}
          <aside className="hidden lg:block">
            <Card className="sticky top-20 p-5">{filters}</Card>
          </aside>

          {/* Results */}
          <div>
            {filtered.length === 0 ? (
              <EmptyState
                icon={<Users className="h-5 w-5" />}
                title="No candidates match these filters"
                description="Try widening the CGPA range, clearing skill filters, or raising the stipend ceiling."
                action={<Button variant="outline" onClick={() => setF(DEFAULTS)}>Reset filters</Button>}
              />
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-2">
                {filtered.map((r, i) => (
                  <CandidateCard key={r.candidate.id} result={r} rank={i + 1} />
                ))}
              </div>
            )}
          </div>
        </div>
      </PageBody>

      {/* Mobile filter drawer */}
      {showFilters && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-ink/30" onClick={() => setShowFilters(false)} />
          <div className="absolute inset-y-0 right-0 w-[85%] max-w-sm overflow-y-auto bg-surface p-5">
            <div className="mb-4 flex items-center justify-between">
              <p className="font-semibold text-ink">Filters</p>
              <button onClick={() => setShowFilters(false)} className="text-muted">
                <X className="h-5 w-5" />
              </button>
            </div>
            {filters}
            <Button className="mt-5 w-full" onClick={() => setShowFilters(false)}>
              Show {filtered.length} candidates
            </Button>
          </div>
        </div>
      )}

      {/* Compare tray */}
      {compareIds.length > 0 && (
        <div className="sticky bottom-0 z-30 border-t border-line bg-surface/95 backdrop-blur-sm">
          <div className="mx-auto flex w-full max-w-7xl items-center gap-3 px-4 py-3 sm:px-6 lg:px-8">
            <Badge tone="accent">{compareIds.length} selected</Badge>
            <span className="text-sm text-ink-soft">Ready to compare side by side</span>
            <div className="ml-auto flex items-center gap-2">
              <Button variant="ghost" size="sm" onClick={clearCompare}>
                Clear
              </Button>
              <Link href="/compare">
                <Button size="sm">
                  <GitCompareArrows className="h-4 w-4" /> Compare {compareIds.length}
                </Button>
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
