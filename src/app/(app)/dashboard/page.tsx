"use client";

import Link from "next/link";
import { useMemo } from "react";
import {
  Users,
  Bookmark,
  ClipboardCheck,
  TrendingUp,
  ArrowUpRight,
  ShieldCheck,
  Sparkles,
  CircleDot,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { CANDIDATES, getCandidate } from "@/lib/candidates";
import { rankCandidates, scoreCandidate } from "@/lib/scoring";
import { TRACK_LABELS } from "@/lib/types";
import { PageHeader, PageBody } from "@/components/app/PageHeader";
import { StatCard } from "@/components/ui/Misc";
import { Card, CardHeader } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { ScoreRing } from "@/components/ui/Score";
import { Avatar } from "@/components/ui/Misc";
import { Button, LinkButton } from "@/components/ui/Button";

const ACTIVITY = [
  { who: "Riya Kapoor", action: "shortlisted", target: "Aarav Mehta", when: "2h ago", tone: "accent" as const },
  { who: "System", action: "re-scored pool after weight change on", target: "Spring Boot", when: "4h ago", tone: "neutral" as const },
  { who: "Rohan Gupta", action: "updated profile —", target: "InvoiceFlow crossed 300 users", when: "yesterday", tone: "success" as const },
  { who: "Arjun Patel", action: "moved to", target: "Future pipeline", when: "yesterday", tone: "neutral" as const },
  { who: "Riya Kapoor", action: "published role", target: "Frontend Engineer Intern", when: "2 days ago", tone: "accent" as const },
];

export default function DashboardPage() {
  const { activeRole, roles, shortlist, setActiveRoleId } = useStore();

  const ranked = useMemo(() => rankCandidates(CANDIDATES, activeRole), [activeRole]);
  const topMatches = ranked.slice(0, 5);
  const avgFit = Math.round(ranked.reduce((s, r) => s + r.total, 0) / ranked.length);

  const shortlistedScores = shortlist
    .map((id) => getCandidate(id))
    .filter(Boolean)
    .map((c) => scoreCandidate(c!, activeRole));

  const pipeline = activeRole.pipeline;
  const funnel = [
    { label: "Sourced", value: pipeline.sourced },
    { label: "Reviewed", value: pipeline.reviewed },
    { label: "Shortlisted", value: Math.max(pipeline.shortlisted, shortlist.length) },
    { label: "Interviewing", value: pipeline.interviewing },
  ];
  const funnelMax = funnel[0].value || 1;

  return (
    <>
      <PageHeader
        title="Hiring dashboard"
        description={`Scoring against “${activeRole.title}” · ${TRACK_LABELS[activeRole.track]} · ${activeRole.model.factors.length} weighted factors`}
        actions={
          <>
            <LinkButton href={`/roles/${activeRole.id}`} variant="outline" size="sm">
              Edit scoring model
            </LinkButton>
            <LinkButton href="/candidates" size="sm">
              View ranked pool <ArrowUpRight className="h-4 w-4" />
            </LinkButton>
          </>
        }
      />

      <PageBody className="space-y-6">
        {/* Stats */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Candidates in pool" value={ranked.length} sub="Matched to this role" icon={<Users className="h-4 w-4" />} />
          <StatCard label="Shortlisted" value={shortlist.length} sub="Across your pools" icon={<Bookmark className="h-4 w-4" />} />
          <StatCard label="Pending review" value={pipeline.reviewed - pipeline.shortlisted > 0 ? pipeline.reviewed - pipeline.shortlisted : 0} sub="Reviewed, not actioned" icon={<ClipboardCheck className="h-4 w-4" />} />
          <StatCard label="Average fit" value={avgFit} trend={{ value: "+4 vs last week", positive: true }} sub="Weighted across pool" icon={<TrendingUp className="h-4 w-4" />} />
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Left: top matches + active roles */}
          <div className="space-y-6 lg:col-span-2">
            <Card>
              <CardHeader
                title="Top matching candidates"
                subtitle="Ranked by your weighted model — every score is explained"
                action={
                  <LinkButton href="/candidates" variant="ghost" size="sm">
                    See all
                  </LinkButton>
                }
              />
              <div className="divide-y divide-line">
                {topMatches.map((r, i) => (
                  <Link
                    key={r.candidate.id}
                    href={`/candidates/${r.candidate.id}`}
                    className="flex items-center gap-4 px-5 py-3.5 transition-colors hover:bg-subtle"
                  >
                    <span className="w-4 text-sm font-semibold text-muted">{i + 1}</span>
                    <Avatar name={r.candidate.name} size={38} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-ink">{r.candidate.name}</p>
                      <p className="truncate text-xs text-muted">{r.summary[0]}</p>
                    </div>
                    <div className="hidden gap-1 sm:flex">
                      {r.strengths.slice(0, 2).map((s) => (
                        <Badge key={s.factor.id} tone="neutral">{s.factor.name}</Badge>
                      ))}
                    </div>
                    <ScoreRing score={r.total} size={42} stroke={4} />
                  </Link>
                ))}
              </div>
            </Card>

            <Card>
              <CardHeader
                title="Active roles"
                subtitle="Switch the active model to re-rank the pool"
                action={<LinkButton href="/roles/new" variant="ghost" size="sm">New role</LinkButton>}
              />
              <div className="divide-y divide-line">
                {roles.map((role) => (
                  <div key={role.id} className="flex items-center gap-4 px-5 py-3.5">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <p className="truncate text-sm font-semibold text-ink">{role.title}</p>
                        <Badge tone={role.status === "active" ? "success" : role.status === "draft" ? "warning" : "neutral"}>
                          {role.status}
                        </Badge>
                        {role.model.fairnessMode && (
                          <Badge tone="accent"><ShieldCheck className="h-3 w-3" /> Fair</Badge>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-muted">
                        {TRACK_LABELS[role.track]} · {role.type} · {role.pipeline.sourced.toLocaleString("en-IN")} sourced · {role.pipeline.shortlisted} shortlisted
                      </p>
                    </div>
                    {role.id === activeRole.id ? (
                      <Badge tone="accent">Active model</Badge>
                    ) : (
                      <Button size="sm" variant="outline" onClick={() => setActiveRoleId(role.id)}>
                        Set active
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            </Card>
          </div>

          {/* Right: funnel + activity */}
          <div className="space-y-6">
            <Card>
              <CardHeader title="Pipeline" subtitle={activeRole.title} />
              <div className="space-y-4 p-5">
                {funnel.map((f) => (
                  <div key={f.label}>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-ink-soft">{f.label}</span>
                      <span className="font-semibold tabular-nums text-ink">{f.value.toLocaleString("en-IN")}</span>
                    </div>
                    <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-line">
                      <div className="h-full rounded-full bg-accent" style={{ width: `${Math.max(4, (f.value / funnelMax) * 100)}%` }} />
                    </div>
                  </div>
                ))}
                <div className="rounded-lg bg-subtle p-3 text-xs text-muted">
                  Conversion sourced → shortlisted:{" "}
                  <span className="font-semibold text-ink">
                    {((funnel[2].value / funnelMax) * 100).toFixed(1)}%
                  </span>
                </div>
              </div>
            </Card>

            {shortlistedScores.length > 0 && (
              <Card>
                <CardHeader title="Your shortlist" subtitle={`${shortlistedScores.length} candidate(s)`} />
                <div className="divide-y divide-line">
                  {shortlistedScores.slice(0, 4).map((r) => (
                    <Link key={r.candidate.id} href={`/candidates/${r.candidate.id}`} className="flex items-center gap-3 px-5 py-3 hover:bg-subtle">
                      <Avatar name={r.candidate.name} size={32} />
                      <span className="flex-1 truncate text-sm font-medium text-ink">{r.candidate.name}</span>
                      <span className="text-sm font-semibold tabular-nums text-ink">{r.total}</span>
                    </Link>
                  ))}
                </div>
              </Card>
            )}

            <Card>
              <CardHeader title="Recent activity" />
              <ul className="space-y-3 p-5">
                {ACTIVITY.map((a, i) => (
                  <li key={i} className="flex gap-3 text-sm">
                    <CircleDot className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${a.tone === "success" ? "text-success" : a.tone === "accent" ? "text-accent" : "text-muted"}`} />
                    <p className="text-ink-soft">
                      <span className="font-medium text-ink">{a.who}</span> {a.action}{" "}
                      <span className="font-medium text-ink">{a.target}</span>
                      <span className="ml-1 text-xs text-muted">· {a.when}</span>
                    </p>
                  </li>
                ))}
              </ul>
            </Card>

            <div className="rounded-xl border border-accent/20 bg-accent-soft p-5">
              <Sparkles className="h-5 w-5 text-accent" />
              <p className="mt-2 text-sm font-semibold text-ink">Shortlist simulation</p>
              <p className="mt-1 text-xs text-ink-soft">
                Try a weight change in the scoring model and preview the new ranking before you commit.
              </p>
              <LinkButton href={`/roles/${activeRole.id}`} size="sm" className="mt-3">
                Open model builder
              </LinkButton>
            </div>
          </div>
        </div>
      </PageBody>
    </>
  );
}
