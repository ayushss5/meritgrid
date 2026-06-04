"use client";

import { useMemo } from "react";
import { Users, Bookmark, Gauge, Filter, ShieldCheck, Info } from "lucide-react";
import { useStore } from "@/lib/store";
import { CANDIDATES } from "@/lib/candidates";
import { rankCandidates } from "@/lib/scoring";
import { PageHeader, PageBody } from "@/components/app/PageHeader";
import { Card, CardHeader } from "@/components/ui/Card";
import { StatCard } from "@/components/ui/Misc";
import { Badge } from "@/components/ui/Badge";

function BarRow({ label, value, max = 100, suffix = "%", tone = "accent" }: { label: string; value: number; max?: number; suffix?: string; tone?: "accent" | "success" | "warning" }) {
  const pct = Math.max(2, (value / max) * 100);
  const color = tone === "success" ? "bg-success" : tone === "warning" ? "bg-warning" : "bg-accent";
  return (
    <div>
      <div className="flex items-center justify-between text-sm">
        <span className="text-ink-soft">{label}</span>
        <span className="font-semibold tabular-nums text-ink">{value}{suffix}</span>
      </div>
      <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-line">
        <div className={`h-full rounded-full ${color}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export default function AnalyticsPage() {
  const { activeRole, shortlist } = useStore();
  const ranked = useMemo(() => rankCandidates(CANDIDATES, activeRole), [activeRole]);

  const avgFit = Math.round(ranked.reduce((s, r) => s + r.total, 0) / ranked.length);
  const reviewed = activeRole.pipeline.reviewed || ranked.length;
  const shortlistRate = ((Math.max(activeRole.pipeline.shortlisted, shortlist.length) / reviewed) * 100).toFixed(1);

  // Fit distribution buckets
  const buckets = [
    { label: "80–100", min: 80, tone: "success" as const },
    { label: "65–79", min: 65, tone: "accent" as const },
    { label: "50–64", min: 50, tone: "warning" as const },
    { label: "0–49", min: 0, tone: "warning" as const },
  ].map((b, i, arr) => {
    const next = arr[i - 1]?.min ?? 101;
    const count = ranked.filter((r) => r.total >= b.min && r.total < next).length;
    return { ...b, count };
  });
  const bucketMax = Math.max(...buckets.map((b) => b.count), 1);

  // Skill gap: coverage of role's required skills across the pool
  const skillGap = activeRole.requiredSkills.map((rs) => {
    const have = CANDIDATES.filter((c) => c.skills.some((s) => (s.name.toLowerCase().includes(rs.toLowerCase()) || rs.toLowerCase().includes(s.name.toLowerCase())) && s.level >= 55)).length;
    return { skill: rs, coverage: Math.round((have / CANDIDATES.length) * 100) };
  });

  // Source quality (mock channels)
  const sources = [
    { name: "Campus drives", share: 34, avgFit: 68, quality: "success" as const },
    { name: "Referrals", share: 22, avgFit: 76, quality: "success" as const },
    { name: "Job board", share: 28, avgFit: 61, quality: "warning" as const },
    { name: "Open-source talent", share: 16, avgFit: 73, quality: "success" as const },
  ];

  // Fairness indicator: background mix by college tier (non-sensitive)
  const tiers = [1, 2, 3].map((t) => ({
    tier: t === 1 ? "Tier 1" : t === 2 ? "Tier 2" : "Tier 3",
    count: CANDIDATES.filter((c) => c.education.collegeTier === t).length,
    shortlisted: ranked.filter((r) => r.candidate.education.collegeTier === t && r.total >= 65).length,
  }));

  return (
    <>
      <PageHeader
        title="Hiring analytics"
        description={`Pipeline performance for “${activeRole.title}”. Metrics are computed live from the scored pool.`}
        actions={<Badge tone="success"><ShieldCheck className="h-3 w-3" /> Fairness indicators on</Badge>}
      />
      <PageBody className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Candidates reviewed" value={reviewed} sub="This role" icon={<Users className="h-4 w-4" />} />
          <StatCard label="Shortlist rate" value={`${shortlistRate}%`} trend={{ value: "+1.2pts", positive: true }} sub="Reviewed → shortlisted" icon={<Bookmark className="h-4 w-4" />} />
          <StatCard label="Average fit score" value={avgFit} sub="Weighted across pool" icon={<Gauge className="h-4 w-4" />} />
          <StatCard label="Strong-fit candidates" value={ranked.filter((r) => r.total >= 65).length} sub="Score ≥ 65" icon={<Filter className="h-4 w-4" />} />
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Funnel */}
          <Card>
            <CardHeader title="Funnel conversion" subtitle={activeRole.title} />
            <div className="space-y-4 p-5">
              {[
                { label: "Sourced", value: activeRole.pipeline.sourced || ranked.length },
                { label: "Reviewed", value: reviewed },
                { label: "Shortlisted", value: Math.max(activeRole.pipeline.shortlisted, shortlist.length) },
                { label: "Interviewing", value: activeRole.pipeline.interviewing },
              ].map((f, i, arr) => (
                <div key={f.label}>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-ink-soft">{f.label}</span>
                    <span className="font-semibold tabular-nums text-ink">
                      {f.value.toLocaleString("en-IN")}
                      {i > 0 && arr[i - 1].value > 0 && (
                        <span className="ml-2 text-xs font-normal text-muted">
                          {((f.value / arr[i - 1].value) * 100).toFixed(0)}%
                        </span>
                      )}
                    </span>
                  </div>
                  <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-line">
                    <div className="h-full rounded-full bg-accent" style={{ width: `${Math.max(3, (f.value / (arr[0].value || 1)) * 100)}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Fit distribution */}
          <Card>
            <CardHeader title="Fit-score distribution" subtitle="Where the pool lands on your model" />
            <div className="flex items-end justify-around gap-4 p-6" style={{ height: 220 }}>
              {buckets.map((b) => (
                <div key={b.label} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
                  <span className="text-sm font-semibold text-ink">{b.count}</span>
                  <div
                    className={`w-full max-w-[56px] rounded-t-lg ${b.tone === "success" ? "bg-success" : b.tone === "accent" ? "bg-accent" : "bg-warning"}`}
                    style={{ height: `${(b.count / bucketMax) * 100}%`, minHeight: 6 }}
                  />
                  <span className="text-xs text-muted">{b.label}</span>
                </div>
              ))}
            </div>
          </Card>

          {/* Skill gap */}
          <Card>
            <CardHeader title="Skill-gap analysis" subtitle="Share of the pool meeting each required skill (≥ 55)" />
            <div className="space-y-4 p-5">
              {skillGap.length === 0 && <p className="text-sm text-muted">No required skills defined for this role.</p>}
              {skillGap.map((s) => (
                <BarRow key={s.skill} label={s.skill} value={s.coverage} tone={s.coverage >= 50 ? "success" : "warning"} />
              ))}
              <p className="text-xs text-muted">Low coverage signals a tight market — consider widening sourcing or relaxing that factor.</p>
            </div>
          </Card>

          {/* Source quality */}
          <Card>
            <CardHeader title="Source quality" subtitle="Channel share and average fit" />
            <div className="space-y-4 p-5">
              {sources.map((s) => (
                <div key={s.name}>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-ink-soft">{s.name}</span>
                    <span className="text-muted">{s.share}% of pool · <span className="font-semibold text-ink">{s.avgFit} avg fit</span></span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-line">
                    <div className={`h-full rounded-full ${s.quality === "success" ? "bg-success" : "bg-warning"}`} style={{ width: `${s.avgFit}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Fairness indicators */}
        <Card>
          <CardHeader
            title="Fairness indicators"
            subtitle="Background mix without exposing sensitive personal attributes"
            action={<Badge tone="accent"><Info className="h-3 w-3" /> Aggregate only</Badge>}
          />
          <div className="grid gap-5 p-5 sm:grid-cols-3">
            {tiers.map((t) => (
              <div key={t.tier} className="rounded-lg border border-line p-4">
                <p className="text-sm font-medium text-ink">{t.tier} colleges</p>
                <p className="mt-1 text-2xl font-semibold tabular-nums text-ink">{t.count}</p>
                <p className="text-xs text-muted">{t.shortlisted} reaching strong-fit (≥ 65)</p>
              </div>
            ))}
          </div>
          <div className="border-t border-line bg-subtle px-5 py-3 text-xs text-muted">
            With fairness mode on, candidates from Tier 2–3 colleges with strong projects rank competitively.
            MeritGrid never uses gender, age, religion or other sensitive attributes in scoring or analytics.
          </div>
        </Card>
      </PageBody>
    </>
  );
}
