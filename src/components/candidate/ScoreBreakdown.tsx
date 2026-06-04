import { CATEGORY_LABELS, CandidateScore, FactorScore } from "@/lib/types";
import { ProgressBar } from "@/components/ui/Score";
import { Badge } from "@/components/ui/Badge";
import { CheckCircle2, AlertTriangle, XCircle, Minus } from "lucide-react";
import { cn } from "@/lib/utils";

const toneMeta = {
  strong: { icon: CheckCircle2, color: "text-success", label: "Strong" },
  neutral: { icon: Minus, color: "text-muted", label: "Met" },
  weak: { icon: AlertTriangle, color: "text-warning", label: "Below preferred" },
  missing: { icon: XCircle, color: "text-danger", label: "Not met" },
} as const;

export function FactorRow({ fs, showWeight = true }: { fs: FactorScore; showWeight?: boolean }) {
  const meta = toneMeta[fs.tone];
  const Icon = meta.icon;
  return (
    <div className="py-3">
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2">
          <Icon className={cn("h-4 w-4 shrink-0", meta.color)} />
          <span className="truncate text-sm font-medium text-ink">{fs.factor.name}</span>
          {fs.factor.required && (
            <Badge tone="muted" className="shrink-0">
              Required
            </Badge>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-3 text-sm">
          {showWeight && <span className="text-muted tabular-nums">{fs.factor.weight}%</span>}
          <span className="w-8 text-right font-semibold tabular-nums text-ink">{fs.score}</span>
        </div>
      </div>
      <div className="mt-2 pl-6">
        <ProgressBar value={fs.score} />
        <p className="mt-1.5 text-xs leading-relaxed text-muted">
          {fs.reason}
          {fs.evidence && (
            <span className="ml-1 text-accent">· {fs.evidence}</span>
          )}
        </p>
      </div>
    </div>
  );
}

export function ScoreBreakdown({ result }: { result: CandidateScore }) {
  return (
    <div className="divide-y divide-line">
      {result.breakdown.map((fs) => (
        <FactorRow key={fs.factor.id} fs={fs} />
      ))}
    </div>
  );
}

export function SignalLists({ result }: { result: CandidateScore }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div>
        <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-success">
          <CheckCircle2 className="h-3.5 w-3.5" /> Strong signals
        </p>
        <ul className="space-y-1.5">
          {result.strengths.length ? (
            result.strengths.map((s) => (
              <li key={s.factor.id} className="text-sm text-ink-soft">
                <span className="font-medium text-ink">{s.factor.name}</span> — {s.reason}
              </li>
            ))
          ) : (
            <li className="text-sm text-muted">No standout strengths for this model.</li>
          )}
        </ul>
      </div>
      <div>
        <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-warning">
          <AlertTriangle className="h-3.5 w-3.5" /> Gaps & weak signals
        </p>
        <ul className="space-y-1.5">
          {result.gaps.length ? (
            result.gaps.map((s) => (
              <li key={s.factor.id} className="text-sm text-ink-soft">
                <span className="font-medium text-ink">{s.factor.name}</span> — {s.reason}
              </li>
            ))
          ) : (
            <li className="text-sm text-muted">No material gaps against this model.</li>
          )}
        </ul>
      </div>
    </div>
  );
}

export function CategoryChips({ result }: { result: CandidateScore }) {
  const byCat = new Map<string, number>();
  result.breakdown.forEach((b) => {
    byCat.set(CATEGORY_LABELS[b.factor.category], b.score);
  });
  return (
    <div className="flex flex-wrap gap-1.5">
      {[...byCat.entries()].map(([cat, score]) => (
        <Badge key={cat} tone={score >= 78 ? "success" : score >= 50 ? "neutral" : "warning"}>
          {cat} {score}
        </Badge>
      ))}
    </div>
  );
}
