import { CANDIDATES } from "@/lib/candidates";
import { getRole } from "@/lib/roles";
import { rankCandidates } from "@/lib/scoring";
import { ScoreRing } from "@/components/ui/Score";
import { Avatar } from "@/components/ui/Misc";
import { Badge } from "@/components/ui/Badge";
import { ShieldCheck } from "lucide-react";

export function RankingPreview() {
  const role = getRole("role-backend-intern")!;
  const ranked = rankCandidates(CANDIDATES, role).slice(0, 4);

  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-surface shadow-lift">
      {/* Window chrome */}
      <div className="flex items-center justify-between border-b border-line bg-subtle px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-line-strong" />
          <span className="h-2.5 w-2.5 rounded-full bg-line-strong" />
          <span className="h-2.5 w-2.5 rounded-full bg-line-strong" />
        </div>
        <span className="text-xs font-medium text-muted">Ranking · {role.title}</span>
        <Badge tone="success">
          <ShieldCheck className="h-3 w-3" /> Fair mode
        </Badge>
      </div>

      <div className="divide-y divide-line">
        {ranked.map((r, i) => (
          <div key={r.candidate.id} className="flex items-center gap-3 px-4 py-3.5 sm:px-5">
            <span className="w-4 text-sm font-semibold text-muted">{i + 1}</span>
            <Avatar name={r.candidate.name} size={36} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-ink">{r.candidate.name}</p>
              <p className="truncate text-xs text-muted">{r.summary[0]}</p>
            </div>
            <div className="hidden w-40 shrink-0 sm:block">
              <div className="flex flex-wrap justify-end gap-1">
                {r.strengths.slice(0, 2).map((s) => (
                  <Badge key={s.factor.id} tone="neutral">
                    {s.factor.name}
                  </Badge>
                ))}
              </div>
            </div>
            <ScoreRing score={r.total} size={42} stroke={4} />
          </div>
        ))}
      </div>

      <div className="border-t border-line bg-subtle px-5 py-2.5 text-center text-xs text-muted">
        Scores reflect this role&apos;s weighted model — not a generic feed. Every number opens a full breakdown.
      </div>
    </div>
  );
}
