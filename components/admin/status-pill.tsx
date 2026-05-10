import { cn } from "@/lib/utils";

type Tone = "neutral" | "warn" | "pos" | "neg" | "info";

const toneStyle: Record<Tone, string> = {
  neutral: "bg-bone text-ink-muted",
  warn: "bg-peach/25 text-ink",
  pos: "bg-sage/30 text-ink",
  neg: "bg-brand-soft text-brand-ink",
  info: "bg-brand-tint text-brand",
};

export function StatusPill({
  tone = "neutral",
  children,
  dot = true,
  className,
}: {
  tone?: Tone;
  children: React.ReactNode;
  dot?: boolean;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2 py-0.5 text-[11px] font-medium tracking-wide whitespace-nowrap",
        toneStyle[tone],
        className,
      )}
    >
      {dot && (
        <span
          className={cn(
            "h-1.5 w-1.5 rounded-full",
            tone === "pos" && "bg-sage",
            tone === "warn" && "bg-peach",
            tone === "neg" && "bg-brand",
            tone === "info" && "bg-brand/70",
            tone === "neutral" && "bg-ink-soft",
          )}
        />
      )}
      {children}
    </span>
  );
}
