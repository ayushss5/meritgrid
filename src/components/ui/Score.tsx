import { cn } from "@/lib/utils";
import { scoreBand } from "@/lib/scoring";

const toneColor = {
  strong: { text: "text-success", ring: "#16a34a", soft: "bg-success-soft" },
  good: { text: "text-accent-hover", ring: "#2563eb", soft: "bg-accent-soft" },
  fair: { text: "text-warning", ring: "#d97706", soft: "bg-warning-soft" },
  low: { text: "text-danger", ring: "#dc2626", soft: "bg-danger-soft" },
} as const;

/** Circular fit-score dial. */
export function ScoreRing({
  score,
  size = 56,
  stroke = 5,
  showLabel = true,
}: {
  score: number;
  size?: number;
  stroke?: number;
  showLabel?: boolean;
}) {
  const band = scoreBand(score);
  const c = toneColor[band.tone];
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (score / 100) * circ;
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#e2e8f0" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={c.ring}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
        />
      </svg>
      {showLabel && (
        <span className={cn("absolute font-semibold tabular-nums", c.text)} style={{ fontSize: size * 0.3 }}>
          {Math.round(score)}
        </span>
      )}
    </div>
  );
}

/** Compact pill showing the numeric score + band label. */
export function ScoreBadge({ score, className }: { score: number; className?: string }) {
  const band = scoreBand(score);
  const c = toneColor[band.tone];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-sm font-semibold tabular-nums",
        c.soft,
        c.text,
        className,
      )}
    >
      {Math.round(score)}
      <span className="text-[11px] font-medium opacity-80">/ 100</span>
    </span>
  );
}

export function ProgressBar({
  value,
  className,
  color,
}: {
  value: number;
  className?: string;
  color?: string;
}) {
  const band = scoreBand(value);
  return (
    <div className={cn("h-1.5 w-full overflow-hidden rounded-full bg-line", className)}>
      <div
        className="h-full rounded-full transition-[width] duration-500"
        style={{ width: `${Math.max(0, Math.min(100, value))}%`, backgroundColor: color ?? toneColor[band.tone].ring }}
      />
    </div>
  );
}
