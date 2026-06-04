"use client";

import Link from "next/link";
import { useMemo } from "react";
import { GitCompareArrows, X, Crown, Bookmark } from "lucide-react";
import { useStore } from "@/lib/store";
import { getCandidate } from "@/lib/candidates";
import { scoreCandidate } from "@/lib/scoring";
import { Candidate } from "@/lib/types";
import { PageHeader, PageBody } from "@/components/app/PageHeader";
import { EmptyState } from "@/components/ui/Misc";
import { Avatar } from "@/components/ui/Misc";
import { Badge } from "@/components/ui/Badge";
import { ScoreBadge } from "@/components/ui/Score";
import { Button, LinkButton } from "@/components/ui/Button";
import { cn, inr } from "@/lib/utils";
import { getRole } from "@/lib/roles";

const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)));

function metrics(c: Candidate, roleId: string) {
  const role = getRole(roleId)!;
  const relevant = role.requiredSkills
    .map((rs) => c.skills.find((s) => s.name.toLowerCase().includes(rs.toLowerCase()) || rs.toLowerCase().includes(s.name.toLowerCase())))
    .filter(Boolean) as { level: number }[];
  const skill = relevant.length ? clamp(relevant.reduce((s, x) => s + x.level, 0) / relevant.length) : 30;
  const education = clamp(({ 1: 92, 2: 78, 3: 64 }[c.education.collegeTier]) * 0.5 + (c.education.cgpa / 10) * 100 * 0.5);
  const project = c.projects.length ? clamp(c.projects.reduce((s, p) => s + (p.depth + p.relevance) / 2, 0) / c.projects.length) : 15;
  const months = c.experience.reduce((s, e) => s + e.durationMonths, 0);
  const experience = clamp(35 + months * 5);
  const compRatio = c.expectedStipend / role.budgetMax;
  const compensation = compRatio <= 0.85 ? 95 : compRatio <= 1 ? 82 : compRatio <= 1.15 ? 55 : 28;
  const reliability = clamp(
    (c.reliability.profileCompleteness + c.reliability.verifiedDocs + c.reliability.claimConsistency + c.reliability.responseRate + c.reliability.interviewAttendance) / 5,
  );
  return { skill, education, project, experience, compensation, reliability };
}

export default function ComparePage() {
  const { compareIds, activeRole, toggleCompare, clearCompare, toggleShortlist, isShortlisted } = useStore();

  const candidates = useMemo(
    () => compareIds.map((id) => getCandidate(id)).filter(Boolean) as Candidate[],
    [compareIds],
  );

  const scored = useMemo(
    () => candidates.map((c) => ({ c, result: scoreCandidate(c, activeRole), m: metrics(c, activeRole.id) })),
    [candidates, activeRole],
  );

  if (candidates.length < 2) {
    return (
      <>
        <PageHeader title="Compare candidates" description="Put 2–4 candidates head to head across every dimension that matters." />
        <PageBody>
          <EmptyState
            icon={<GitCompareArrows className="h-5 w-5" />}
            title={candidates.length === 1 ? "Add at least one more candidate" : "No candidates selected to compare"}
            description="Select 2 to 4 candidates from the discovery page using the Compare button, then return here."
            action={<LinkButton href="/candidates">Go to candidates</LinkButton>}
          />
        </PageBody>
      </>
    );
  }

  const rows: { label: string; key: keyof ReturnType<typeof metrics> | "total"; hint?: string }[] = [
    { label: "Overall fit score", key: "total", hint: "Weighted model" },
    { label: "Skill match", key: "skill", hint: "Role-required stack" },
    { label: "Education match", key: "education", hint: "Degree, tier, CGPA" },
    { label: "Project quality", key: "project", hint: "Depth & relevance" },
    { label: "Experience", key: "experience", hint: "Hands-on months" },
    { label: "Compensation fit", key: "compensation", hint: "vs role budget" },
    { label: "Risk & reliability", key: "reliability", hint: "Verification & consistency" },
  ];

  const valueOf = (s: (typeof scored)[number], key: string) =>
    key === "total" ? s.result.total : (s.m as Record<string, number>)[key];

  const bestIn = (key: string) => Math.max(...scored.map((s) => valueOf(s, key)));

  return (
    <>
      <PageHeader
        title="Compare candidates"
        description={`${candidates.length} candidates · scored against “${activeRole.title}”`}
        actions={
          <>
            <Button variant="ghost" size="sm" onClick={clearCompare}>Clear all</Button>
            <LinkButton href="/candidates" variant="outline" size="sm">Add more</LinkButton>
          </>
        }
      />
      <PageBody>
        <div className="overflow-x-auto rounded-xl border border-line bg-surface shadow-card">
          <table className="w-full min-w-[640px] border-collapse">
            <thead>
              <tr className="border-b border-line">
                <th className="w-44 p-4 text-left align-bottom text-xs font-semibold uppercase tracking-wide text-muted">
                  Dimension
                </th>
                {scored.map((s) => (
                  <th key={s.c.id} className="border-l border-line p-4 align-top">
                    <div className="flex items-start justify-between gap-2">
                      <Link href={`/candidates/${s.c.id}`} className="flex items-center gap-2.5">
                        <Avatar name={s.c.name} size={40} />
                        <span className="text-left">
                          <span className="block text-sm font-semibold text-ink hover:text-accent">{s.c.name}</span>
                          <span className="block text-xs font-normal text-muted">{s.c.education.college}</span>
                        </span>
                      </Link>
                      <button onClick={() => toggleCompare(s.c.id)} className="text-muted hover:text-ink" aria-label="Remove">
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, ri) => {
                const best = bestIn(row.key);
                return (
                  <tr key={row.key} className={cn("border-b border-line", ri % 2 === 1 && "bg-subtle/40")}>
                    <td className="p-4 align-middle">
                      <p className="text-sm font-medium text-ink">{row.label}</p>
                      {row.hint && <p className="text-xs text-muted">{row.hint}</p>}
                    </td>
                    {scored.map((s) => {
                      const v = valueOf(s, row.key);
                      const isBest = v === best && scored.length > 1;
                      return (
                        <td key={s.c.id} className="border-l border-line p-4 align-middle">
                          <div className="flex items-center gap-2">
                            <ScoreBadge score={v} />
                            {isBest && (
                              <span className="inline-flex items-center gap-1 text-xs font-medium text-success">
                                <Crown className="h-3.5 w-3.5" /> Best
                              </span>
                            )}
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                );
              })}

              {/* Availability */}
              <tr className="border-b border-line">
                <td className="p-4 text-sm font-medium text-ink">Availability</td>
                {scored.map((s) => (
                  <td key={s.c.id} className="border-l border-line p-4 text-sm text-ink-soft">{s.c.availability}</td>
                ))}
              </tr>
              {/* Expected stipend */}
              <tr className="border-b border-line bg-subtle/40">
                <td className="p-4 text-sm font-medium text-ink">Expected stipend</td>
                {scored.map((s) => (
                  <td key={s.c.id} className="border-l border-line p-4 text-sm text-ink-soft">{inr(s.c.expectedStipend)}/mo</td>
                ))}
              </tr>
              {/* Top strengths */}
              <tr className="border-b border-line">
                <td className="p-4 align-top text-sm font-medium text-ink">Top strengths</td>
                {scored.map((s) => (
                  <td key={s.c.id} className="border-l border-line p-4 align-top">
                    <div className="flex flex-wrap gap-1.5">
                      {s.result.strengths.slice(0, 3).map((st) => (
                        <Badge key={st.factor.id} tone="success">{st.factor.name}</Badge>
                      ))}
                      {s.result.strengths.length === 0 && <span className="text-xs text-muted">—</span>}
                    </div>
                  </td>
                ))}
              </tr>
              {/* Gaps */}
              <tr className="border-b border-line bg-subtle/40">
                <td className="p-4 align-top text-sm font-medium text-ink">Gaps</td>
                {scored.map((s) => (
                  <td key={s.c.id} className="border-l border-line p-4 align-top">
                    <div className="flex flex-wrap gap-1.5">
                      {s.result.gaps.slice(0, 3).map((g) => (
                        <Badge key={g.factor.id} tone="warning">{g.factor.name}</Badge>
                      ))}
                      {s.result.gaps.length === 0 && <span className="text-xs text-muted">None</span>}
                    </div>
                  </td>
                ))}
              </tr>
              {/* Action */}
              <tr>
                <td className="p-4 text-sm font-medium text-ink">Action</td>
                {scored.map((s) => (
                  <td key={s.c.id} className="border-l border-line p-4">
                    <Button
                      size="sm"
                      variant={isShortlisted(s.c.id) ? "secondary" : "primary"}
                      onClick={() => toggleShortlist(s.c.id)}
                    >
                      <Bookmark className={cn("h-4 w-4", isShortlisted(s.c.id) && "fill-current")} />
                      {isShortlisted(s.c.id) ? "Shortlisted" : "Shortlist"}
                    </Button>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
        <p className="mt-4 text-xs text-muted">
          Comparison uses only role-relevant, recruiter-selected dimensions. Sensitive personal attributes are never shown or scored.
        </p>
      </PageBody>
    </>
  );
}
