"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowLeft,
  Bookmark,
  GitCompareArrows,
  MapPin,
  CalendarClock,
  GraduationCap,
  FolderGit2,
  Globe,
  ShieldCheck,
  ExternalLink,
  Star,
  Sparkles,
  ChevronDown,
  FileText,
  History,
  XCircle,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { getCandidate } from "@/lib/candidates";
import { scoreCandidate } from "@/lib/scoring";
import { POOLS, PoolKey } from "@/lib/types";
import { Card, CardHeader } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ScoreRing, ProgressBar } from "@/components/ui/Score";
import { Avatar } from "@/components/ui/Misc";
import { ScoreBreakdown, SignalLists } from "./ScoreBreakdown";
import { cn, inr, relativeDate } from "@/lib/utils";

export function CandidateProfile({ id }: { id: string }) {
  const c = getCandidate(id)!;
  const { activeRole, isShortlisted, toggleShortlist, toggleCompare, compareIds, pools, togglePool } = useStore();
  const result = useMemo(() => scoreCandidate(c, activeRole), [c, activeRole]);
  const [poolOpen, setPoolOpen] = useState(false);

  const shortlisted = isShortlisted(c.id);
  const comparing = compareIds.includes(c.id);
  const myPools = pools[c.id] ?? [];

  const missingReqs = result.breakdown.filter((b) => b.factor.required && !b.meetsThreshold);

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <Link href="/candidates" className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink">
        <ArrowLeft className="h-4 w-4" /> Back to candidates
      </Link>

      {/* Header card */}
      <Card className="overflow-hidden">
        <div className="flex flex-col gap-5 p-6 sm:flex-row sm:items-start">
          <Avatar name={c.name} size={64} />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-semibold tracking-tight text-ink sm:text-2xl">{c.name}</h1>
              {c.reliability.verifiedDocs >= 80 && (
                <Badge tone="success"><ShieldCheck className="h-3 w-3" /> Verified profile</Badge>
              )}
            </div>
            <p className="mt-1 text-sm text-ink-soft">{c.headline}</p>
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-muted">
              <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {c.location} · {c.workMode}</span>
              <span className="inline-flex items-center gap-1"><CalendarClock className="h-3.5 w-3.5" /> {c.availability}</span>
              <span className="inline-flex items-center gap-1"><GraduationCap className="h-3.5 w-3.5" /> {c.education.college}</span>
              <span>Expects {inr(c.expectedStipend)}/mo</span>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              {c.links.github && (
                <a href={c.links.github} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-sm text-ink-soft hover:bg-subtle">
                  <FolderGit2 className="h-4 w-4" /> GitHub <ExternalLink className="h-3 w-3 text-muted" />
                </a>
              )}
              {c.links.portfolio && (
                <a href={c.links.portfolio} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-sm text-ink-soft hover:bg-subtle">
                  <Globe className="h-4 w-4" /> Portfolio <ExternalLink className="h-3 w-3 text-muted" />
                </a>
              )}
            </div>
          </div>

          {/* Score + actions */}
          <div className="flex shrink-0 flex-col items-center gap-3 sm:items-end">
            <div className="flex items-center gap-3">
              <div className="text-right">
                <p className="text-xs text-muted">Fit for</p>
                <p className="max-w-[140px] truncate text-sm font-medium text-ink">{activeRole.title}</p>
              </div>
              <ScoreRing score={result.total} size={64} />
            </div>
            <div className="flex items-center gap-2">
              <Button size="sm" variant={comparing ? "secondary" : "outline"} onClick={() => toggleCompare(c.id)}>
                <GitCompareArrows className="h-4 w-4" /> {comparing ? "Comparing" : "Compare"}
              </Button>
              <Button size="sm" variant={shortlisted ? "secondary" : "primary"} onClick={() => toggleShortlist(c.id)}>
                <Bookmark className={cn("h-4 w-4", shortlisted && "fill-current")} /> {shortlisted ? "Shortlisted" : "Shortlist"}
              </Button>
              <div className="relative">
                <Button size="sm" variant="outline" onClick={() => setPoolOpen((o) => !o)} onBlur={() => setTimeout(() => setPoolOpen(false), 150)}>
                  Pools <ChevronDown className="h-4 w-4" />
                </Button>
                {poolOpen && (
                  <div className="absolute right-0 top-11 z-20 w-60 rounded-xl border border-line bg-surface p-1.5 shadow-lift">
                    {POOLS.map((p) => (
                      <button
                        key={p.key}
                        onMouseDown={() => togglePool(c.id, p.key as PoolKey)}
                        className="flex w-full items-start gap-2 rounded-lg px-2 py-1.5 text-left hover:bg-subtle"
                      >
                        <span className={cn("mt-1 h-3.5 w-3.5 shrink-0 rounded border", myPools.includes(p.key) ? "border-accent bg-accent" : "border-line-strong")} />
                        <span>
                          <span className="block text-sm font-medium text-ink">{p.label}</span>
                          <span className="block text-xs text-muted">{p.hint}</span>
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
            {myPools.length > 0 && (
              <div className="flex flex-wrap justify-end gap-1">
                {myPools.map((pk) => (
                  <Badge key={pk} tone="accent">{POOLS.find((p) => p.key === pk)?.label}</Badge>
                ))}
              </div>
            )}
          </div>
        </div>

        {c.recentChange && (
          <div className="flex items-start gap-2 border-t border-line bg-accent-soft px-6 py-3 text-sm text-ink-soft">
            <History className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
            <span>
              <span className="font-medium text-ink">What changed · {relativeDate(c.lastUpdated)}:</span> {c.recentChange}
            </span>
          </div>
        )}
      </Card>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        {/* Main column */}
        <div className="space-y-6 lg:col-span-2">
          {/* Fit analysis */}
          <Card>
            <CardHeader
              title="Recruiter fit analysis"
              subtitle={`Scored against your “${activeRole.title}” model`}
              action={<Badge tone={result.gated ? "danger" : "success"}>{result.gated ? "Gated" : "Eligible"}</Badge>}
            />
            <div className="space-y-5 p-5">
              {result.gated && (
                <div className="rounded-lg border border-danger/20 bg-danger-soft p-3 text-sm text-danger">
                  <p className="font-medium">Required factors not met:</p>
                  <ul className="mt-1 list-inside list-disc">
                    {result.gatedReasons.map((g, i) => <li key={i}>{g}</li>)}
                  </ul>
                </div>
              )}
              <SignalLists result={result} />
            </div>
          </Card>

          {/* Score breakdown */}
          <Card>
            <CardHeader title="Score breakdown" subtitle="Every factor's weight, sub-score and reasoning" />
            <div className="px-5">
              <ScoreBreakdown result={result} />
            </div>
            <div className="border-t border-line bg-subtle px-5 py-3 text-xs text-muted">
              Final fit = Σ (sub-score × weight) ÷ total active weight. Recruiter-selected criteria only.
            </div>
          </Card>

          {/* Skill evidence */}
          <Card>
            <CardHeader title="Skill evidence" subtitle="Proficiency derived from work, not self-rating" />
            <div className="space-y-3 p-5">
              {c.skills.map((s) => (
                <div key={s.name}>
                  <div className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-1.5 font-medium text-ink">
                      {s.name}
                      {s.verified ? (
                        <Badge tone="success"><ShieldCheck className="h-3 w-3" /> Verified</Badge>
                      ) : (
                        <Badge tone="warning">Unverified</Badge>
                      )}
                    </span>
                    <span className="font-semibold tabular-nums text-ink">{s.level}</span>
                  </div>
                  <div className="mt-1.5"><ProgressBar value={s.level} /></div>
                  {s.evidence && <p className="mt-1 text-xs text-muted">Evidence: {s.evidence}</p>}
                </div>
              ))}
            </div>
          </Card>

          {/* Projects */}
          <Card>
            <CardHeader title="Projects" subtitle="Project-first evaluation — depth, relevance and traction" />
            <div className="divide-y divide-line">
              {c.projects.map((p) => (
                <div key={p.name} className="p-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="text-sm font-semibold text-ink">{p.name}</h4>
                    {p.live && <Badge tone="success">Live</Badge>}
                    {p.github && (
                      <Badge tone="neutral"><Star className="h-3 w-3" /> {p.stars}</Badge>
                    )}
                    {p.traction > 0 && <Badge tone="accent">~{p.traction} users</Badge>}
                    {p.documented && <Badge tone="muted">Documented</Badge>}
                  </div>
                  <p className="mt-1.5 text-sm text-ink-soft">{p.summary}</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {p.tech.map((t) => <Badge key={t} tone="neutral">{t}</Badge>)}
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-4 sm:max-w-sm">
                    <div>
                      <p className="text-xs text-muted">Technical depth</p>
                      <ProgressBar value={p.depth} className="mt-1" />
                    </div>
                    <div>
                      <p className="text-xs text-muted">Real-world relevance</p>
                      <ProgressBar value={p.relevance} className="mt-1" />
                    </div>
                  </div>
                  <div className="mt-3 flex gap-3 text-sm">
                    {p.liveUrl && <a href={p.liveUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-accent hover:underline">Live <ExternalLink className="h-3 w-3" /></a>}
                    {p.repoUrl && <a href={p.repoUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-accent hover:underline">Repository <ExternalLink className="h-3 w-3" /></a>}
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Experience */}
          <Card>
            <CardHeader title="Experience" />
            <div className="divide-y divide-line">
              {c.experience.length === 0 && (
                <p className="px-5 py-6 text-sm text-muted">No formal work experience yet — evaluate on projects and assessments.</p>
              )}
              {c.experience.map((e, i) => (
                <div key={i} className="flex gap-4 p-5">
                  <div className="mt-1 h-2 w-2 shrink-0 rounded-full bg-accent" />
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold text-ink">{e.role} · {e.org}</p>
                      <Badge tone="neutral">{e.kind}</Badge>
                    </div>
                    <p className="text-xs text-muted">{e.period} · {e.durationMonths} months</p>
                    <ul className="mt-2 space-y-1">
                      {e.highlights.map((h, j) => (
                        <li key={j} className="text-sm text-ink-soft">— {h}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Education & academics */}
          <Card>
            <CardHeader title="Education & academics" />
            <div className="space-y-3 p-5 text-sm">
              <div>
                <p className="font-medium text-ink">{c.education.degree}</p>
                <p className="text-muted">{c.education.branch} · {c.education.college}</p>
                <p className="text-muted">Graduating {c.education.gradYear}</p>
              </div>
              <div className="grid grid-cols-3 gap-3 border-t border-line pt-3">
                <Stat label="CGPA" value={c.education.cgpa.toFixed(1)} />
                <Stat label="Class XII" value={`${c.education.twelfth}%`} />
                <Stat label="Class X" value={`${c.education.tenth}%`} />
              </div>
              <div className="border-t border-line pt-3">
                <p className="text-xs text-muted">Academic consistency</p>
                <ProgressBar value={c.education.consistency} className="mt-1.5" />
              </div>
            </div>
          </Card>

          {/* Missing requirements */}
          <Card>
            <CardHeader title="Missing requirements" />
            <div className="p-5">
              {missingReqs.length === 0 ? (
                <p className="text-sm text-success">Meets all required factors for this role.</p>
              ) : (
                <ul className="space-y-2">
                  {missingReqs.map((m) => (
                    <li key={m.factor.id} className="flex items-start gap-2 text-sm text-ink-soft">
                      <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-danger" />
                      <span><span className="font-medium text-ink">{m.factor.name}</span> — {m.reason}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </Card>

          {/* Evidence layer */}
          <Card>
            <CardHeader title="Evidence layer" subtitle="Proof behind the profile" />
            <div className="divide-y divide-line">
              {c.evidence.map((e, i) => (
                <div key={i} className="flex items-center gap-3 px-5 py-3">
                  <FileText className="h-4 w-4 shrink-0 text-muted" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm text-ink">{e.label}</p>
                    <p className="text-xs text-muted">{e.type}</p>
                  </div>
                  {e.verified ? (
                    <Badge tone="success"><ShieldCheck className="h-3 w-3" /> Verified</Badge>
                  ) : (
                    <Badge tone="warning">Pending</Badge>
                  )}
                </div>
              ))}
            </div>
          </Card>

          {/* Reliability */}
          <Card>
            <CardHeader title="Reliability signals" />
            <div className="space-y-3 p-5">
              {[
                ["Profile completeness", c.reliability.profileCompleteness],
                ["Documents verified", c.reliability.verifiedDocs],
                ["Claim consistency", c.reliability.claimConsistency],
                ["Response rate", c.reliability.responseRate],
                ["Interview attendance", c.reliability.interviewAttendance],
              ].map(([label, v]) => (
                <div key={label as string}>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-ink-soft">{label}</span>
                    <span className="font-medium tabular-nums text-ink">{v as number}%</span>
                  </div>
                  <ProgressBar value={v as number} className="mt-1.5" />
                </div>
              ))}
            </div>
          </Card>

          {/* Interview notes */}
          <Card>
            <CardHeader title="Interview notes" action={<Sparkles className="h-4 w-4 text-muted" />} />
            <div className="p-5">
              <textarea
                placeholder="Add private notes for your hiring team…"
                defaultValue={
                  result.total >= 75
                    ? "Strong signal on the weighted model. Recommend a technical first round focused on the core stack."
                    : ""
                }
                className="min-h-[96px] w-full resize-y rounded-lg border border-line bg-surface p-3 text-sm focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
              />
              <p className="mt-2 text-xs text-muted">Notes are visible to your team only and are never used in scoring.</p>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-subtle p-2.5 text-center">
      <p className="text-base font-semibold tabular-nums text-ink">{value}</p>
      <p className="text-xs text-muted">{label}</p>
    </div>
  );
}
