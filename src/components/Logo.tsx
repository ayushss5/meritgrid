import Link from "next/link";
import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-grid h-8 w-8 grid-cols-2 gap-0.5 rounded-lg bg-accent p-1.5",
        className,
      )}
      aria-hidden
    >
      <span className="rounded-[2px] bg-white/95" />
      <span className="rounded-[2px] bg-white/55" />
      <span className="rounded-[2px] bg-white/55" />
      <span className="rounded-[2px] bg-white/95" />
    </span>
  );
}

export function Logo({
  className,
  href = "/",
  showWordmark = true,
}: {
  className?: string;
  href?: string;
  showWordmark?: boolean;
}) {
  return (
    <Link href={href} className={cn("flex items-center gap-2.5", className)}>
      <LogoMark />
      {showWordmark && (
        <span className="text-[17px] font-semibold tracking-tight text-ink">
          Merit<span className="text-accent">Grid</span>
        </span>
      )}
    </Link>
  );
}
