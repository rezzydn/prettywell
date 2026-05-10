import { cn } from "@/lib/utils";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import type { LucideIcon } from "lucide-react";

export type KpiCardProps = {
  label: string;
  value: string;
  delta?: { value: string; positive: boolean; hint?: string };
  icon?: LucideIcon;
  spark?: number[];
  className?: string;
};

export function KpiCard({ label, value, delta, icon: Icon, spark, className }: KpiCardProps) {
  return (
    <div
      className={cn(
        "relative bg-paper border border-line p-5 lg:p-6 group transition-colors hover:border-ink/15",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="text-[10px] uppercase tracking-[0.2em] text-ink-soft font-medium">
          {label}
        </div>
        {Icon && (
          <div className="h-8 w-8 inline-flex items-center justify-center bg-bone text-ink-muted">
            <Icon className="h-4 w-4" strokeWidth={1.6} />
          </div>
        )}
      </div>

      <div className="mt-3 flex items-baseline gap-3">
        <div className="font-display text-[32px] leading-none tracking-tight tabular-nums">
          {value}
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between gap-3">
        {delta ? (
          <div className="inline-flex items-center gap-1 text-[12px]">
            <span
              className={cn(
                "inline-flex items-center gap-0.5 font-medium tabular-nums",
                delta.positive ? "text-brand" : "text-ink-soft",
              )}
            >
              {delta.positive ? (
                <ArrowUpRight className="h-3 w-3" />
              ) : (
                <ArrowDownRight className="h-3 w-3" />
              )}
              {delta.value}
            </span>
            {delta.hint && <span className="text-ink-soft">{delta.hint}</span>}
          </div>
        ) : (
          <span />
        )}
        {spark && spark.length > 1 && <Sparkline values={spark} />}
      </div>
    </div>
  );
}

function Sparkline({ values }: { values: number[] }) {
  const w = 80;
  const h = 22;
  const max = Math.max(...values);
  const min = Math.min(...values);
  const range = Math.max(1, max - min);
  const step = w / (values.length - 1);
  const pts = values
    .map((v, i) => `${i * step},${h - ((v - min) / range) * h}`)
    .join(" ");
  return (
    <svg width={w} height={h} className="text-brand/70">
      <polyline
        points={pts}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
