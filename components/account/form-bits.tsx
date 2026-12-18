"use client";

import { useFormStatus } from "react-dom";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";


/** Label + control + inline error, wired with aria-describedby. */
export function AuthField({
  id,
  label,
  error,
  hint,
  right,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  right?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div>
      <span className="mb-1 flex items-center justify-between">
        <label htmlFor={id} className="eyebrow text-ink-soft">
          {label}
        </label>
        {right}
      </span>
      {children}
      {error ? (
        <span id={`${id}-error`} className="mt-1.5 block text-xs text-brand">
          {error}
        </span>
      ) : hint ? (
        <span className="mt-1.5 block text-xs text-ink-soft">{hint}</span>
      ) : null}
    </div>
  );
}

/** Props for an input that may carry an error. */
export const invalid = (id: string, error?: string) =>
  error ? { "aria-invalid": true as const, "aria-describedby": `${id}-error`, className: "border-brand" } : {};

export function SubmitButton({ label, pendingLabel, className }: { label: string; pendingLabel: string; className?: string }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" size="lg" disabled={pending} aria-busy={pending} className={cn("w-full", className)}>
      {pending && <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden />}
      {pending ? pendingLabel : label}
    </Button>
  );
}

export function FormMessage({ ok, children }: { ok: boolean; children: React.ReactNode }) {
  return (
    <p role={ok ? "status" : "alert"} className={cn("rounded-xl px-4 py-3 text-sm", ok ? "bg-sage/25 text-ink" : "bg-brand-tint text-brand")}>
      {children}
    </p>
  );
}
