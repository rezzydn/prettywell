"use client";

import Link from "next/link";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export type StepItem = { label: string; href?: string; state: "done" | "current" | "todo" };

/** Cart → details & payment → done; shared by checkout and the order page. */
export function Steps({ items }: { items: StepItem[] }) {
  return (
    <nav aria-label="Checkout">
      <ol className="flex items-center gap-2 text-sm sm:gap-3">
        {items.map((s, i) => {
          const dot = (
            <span
              className={cn(
                "inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-medium tabular-nums",
                s.state === "done" && "bg-brand text-paper",
                s.state === "current" && "bg-ink text-paper",
                s.state === "todo" && "border border-line text-ink-soft",
              )}
            >
              {s.state === "done" ? <Check className="h-3 w-3" strokeWidth={3} aria-hidden /> : i + 1}
            </span>
          );
          const label = (
            <span
              className={cn(
                s.state === "current" ? "font-medium text-ink" : "text-ink-soft",
                s.state !== "current" && "hidden sm:inline",
              )}
            >
              {s.label}
            </span>
          );
          return (
            <li key={s.label} className="flex items-center gap-2 sm:gap-3" aria-current={s.state === "current" ? "step" : undefined}>
              {i > 0 && <span className="h-px w-6 bg-line sm:w-10" aria-hidden />}
              {s.href ? (
                <Link href={s.href} className="tap inline-flex items-center gap-2 hover:text-brand">
                  {dot}
                  {label}
                </Link>
              ) : (
                <span className="inline-flex items-center gap-2">
                  {dot}
                  {label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
