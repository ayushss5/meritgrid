"use client";

import Link from "next/link";
import {
  Bookmark,
  GitCompareArrows,
  MapPin,
  GraduationCap,
  CalendarClock,
  ShieldCheck,
  ChevronRight,
} from "lucide-react";
import { CandidateScore } from "@/lib/types";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { ScoreRing } from "@/components/ui/Score";
import { Button } from "@/components/ui/Button";
import { scoreBand } from "@/lib/scoring";
import { useStore } from "@/lib/store";
import { cn, inr } from "@/lib/utils";

export function CandidateCard({ result, rank }: { result: CandidateScore; rank: number }) {
  const { candidate: c } = result;
  const { isShortlisted, toggleShortlist, toggleCompare, compareIds } = useStore();
  const shortlisted = isShortlisted(c.id);
  const comparing = compareIds.includes(c.id);
  const band = scoreBand(result.total);

  const topSkills = [...c.skills].sort((a, b) => b.level - a.level).slice(0, 4);
  const topProject = [...c.projects].sort((a, b) => b.depth + b.relevance - (a.depth + a.relevance))[0];

  return (
    <Card className={cn("flex flex-col overflow-hidden transition-shadow hover:shadow-pop", result.gated && "opacity-90")}>
      <div className="flex items-start gap-4 p-5">
        <div className="flex flex-col items-center gap-1">
          <span className="text-xs font-semibold text-muted">#{rank}</span>
          <ScoreRing score={result.total} size={56} />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <Link href={`/candidates/${c.id}`} className="block truncate text-base font-semibold text-ink hover:text-accent">
                {c.name}
              </Link>
              <p className="mt-0.5 truncate text-sm text-ink-soft">{c.headline}</p>
            </div>
            <Badge tone={band.tone === "strong" ? "success" : band.tone === "good" ? "accent" : band.tone === "fair" ? "warning" : "danger"}>
              {band.label}
            </Badge>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-muted">
            <span className="inline-flex items-center gap-1">
              <GraduationCap className="h-3.5 w-3.5" /> {c.education.college} · {c.education.cgpa.toFixed(1)} CGPA
            </span>
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5" /> {c.location} · {c.workMode}
            </span>
            <span className="inline-flex items-center gap-1">
              <CalendarClock className="h-3.5 w-3.5" /> {c.availability}
            </span>
          </div>
        </div>
      </div>

      {/* Skills */}
      <div className="flex flex-wrap gap-1.5 px-5">
        {topSkills.map((s) => (
          <Badge key={s.name} tone={s.verified ? "neutral" : "muted"}>
            {s.verified && <ShieldCheck className="h-3 w-3 text-success" />}
            {s.name}
          </Badge>
        ))}
      </div>

      {/* Project + explanation */}
      <div className="mt-4 space-y-3 px-5">
        {topProject && (
          <div className="rounded-lg bg-subtle p-3">
            <p className="text-xs font-medium text-ink">
              {topProject.name}
              {topProject.live && <span className="ml-1.5 font-normal text-success">· live</span>}
              {topProject.traction > 0 && <span className="ml-1.5 font-normal text-muted">· ~{topProject.traction} users</span>}
            </p>
            <p className="mt-0.5 line-clamp-1 text-xs text-muted">{topProject.summary}</p>
          </div>
        )}

        <div>
          <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-muted">Why this rank</p>
          <ul className="space-y-1">
            {result.summary.slice(0, 3).map((line, i) => (
              <li key={i} className="flex gap-2 text-xs text-ink-soft">
                <span className={cn("mt-1.5 h-1 w-1 shrink-0 rounded-full", line.startsWith("Strong") ? "bg-success" : line.startsWith("Missing") ? "bg-danger" : "bg-warning")} />
                {line}
              </li>
            ))}
          </ul>
        </div>

        {result.gated && (
          <div className="rounded-lg border border-danger/20 bg-danger-soft px-3 py-2 text-xs text-danger">
            Gated: {result.gatedReasons[0]}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="mt-4 flex items-center gap-2 border-t border-line p-3">
        <span className="ml-1 text-xs text-muted">Expects {inr(c.expectedStipend)}/mo</span>
        <div className="ml-auto flex items-center gap-2">
          <Button
            size="sm"
            variant={comparing ? "secondary" : "ghost"}
            onClick={() => toggleCompare(c.id)}
            title={compareIds.length >= 4 && !comparing ? "Compare up to 4" : "Add to compare"}
          >
            <GitCompareArrows className="h-4 w-4" />
            {comparing ? "Comparing" : "Compare"}
          </Button>
          <Button size="sm" variant={shortlisted ? "secondary" : "outline"} onClick={() => toggleShortlist(c.id)}>
            <Bookmark className={cn("h-4 w-4", shortlisted && "fill-accent text-accent")} />
            {shortlisted ? "Shortlisted" : "Shortlist"}
          </Button>
          <Link href={`/candidates/${c.id}`} className="rounded-lg p-2 text-muted hover:bg-subtle hover:text-ink" aria-label="Open profile">
            <ChevronRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </Card>
  );
}
