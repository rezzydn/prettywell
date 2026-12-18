"use client";

import { createContext, useContext, useMemo } from "react";
import { useFormStatus } from "react-dom";
import { ArrowUpRight, Check, RotateCcw } from "lucide-react";
import type { ContentSaveState } from "@/app/(admin)/admin/homepage/actions";
import { Button } from "@/components/ui/button";
import type { L } from "@/lib/home-content";
import { cn } from "@/lib/utils";

/** Form pieces shared by the content editors (Beranda, Halaman). */

export const inputCls =
  "h-11 w-full border border-line bg-transparent px-3 text-sm text-ink outline-none focus:border-brand transition-colors";
export const areaCls =
  "w-full border border-line bg-transparent px-3 py-2.5 text-sm leading-relaxed text-ink outline-none focus:border-brand transition-colors";

export function Group({
  id,
  title,
  description,
  changed,
  muted,
  onReset,
  children,
}: {
  id: string;
  title: string;
  description: string;
  changed: boolean;
  muted?: boolean;
  onReset: () => void;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-6 border-t border-line pt-6">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className={cn("font-display text-2xl tracking-tight", muted && "text-ink-soft")}>{title}</h2>
          <p className="mt-1 text-[13px] text-ink-soft">{description}</p>
        </div>
        {changed && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex h-11 items-center gap-1.5 px-2 text-[13px] text-ink-soft hover:text-ink"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Pakai teks bawaan
          </button>
        )}
      </div>
      <div className={cn("space-y-5", muted && "opacity-70")}>{children}</div>
    </section>
  );
}

export function FieldLabel({ children }: { children: React.ReactNode }) {
  return <span className="mb-1.5 block text-[12px] font-medium text-ink-muted">{children}</span>;
}

/** Indonesian and English side by side. Empty falls back to the built-in text (shown as placeholder). */
/** True inside an editor for an Indonesian-only page: LField then shows just the ID input. */
export const IdOnlyContext = createContext(false);

export function LField({
  label,
  hint,
  value,
  def,
  onChange,
  multiline,
}: {
  label: string;
  hint?: string;
  value: L;
  def: L;
  onChange: (v: L) => void;
  multiline?: boolean;
}) {
  const idOnly = useContext(IdOnlyContext);
  const langs = idOnly ? (["id"] as const) : (["id", "en"] as const);
  return (
    <div>
      <FieldLabel>
        {label}
        {hint && <span className="ml-2 font-normal text-ink-soft">{hint}</span>}
      </FieldLabel>
      <div className={idOnly ? "max-w-3xl" : "grid grid-cols-1 gap-3 md:grid-cols-2"}>
        {langs.map((lang) => {
          const props = {
            value: value[lang],
            placeholder: def[lang],
            "aria-label": idOnly ? label : `${label} (${lang.toUpperCase()})`,
            onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
              onChange({ ...value, [lang]: e.target.value }),
          };
          return (
            <div key={lang} className="relative">
              {!idOnly && (
                <span className="pointer-events-none absolute right-2 top-2 bg-bone px-1.5 py-0.5 text-[10px] font-medium tracking-wider text-ink-soft">
                  {lang.toUpperCase()}
                </span>
              )}
              {multiline ? (
                <textarea rows={3} {...props} className={idOnly ? areaCls : areaCls + " pr-11"} />
              ) : (
                <input {...props} className={idOnly ? inputCls : inputCls + " pr-11"} />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function ButtonFields({
  title,
  label,
  labelDef,
  href,
  hrefDef,
  onLabel,
  onHref,
}: {
  title: string;
  label: L;
  labelDef: L;
  href: string;
  hrefDef: string;
  onLabel: (v: L) => void;
  onHref: (v: string) => void;
}) {
  return (
    <fieldset className="border border-line p-4">
      <legend className="px-1 text-[12px] font-medium text-ink-muted">{title}</legend>
      <div className="space-y-3">
        <LField label="Teks" value={label} def={labelDef} onChange={onLabel} />
        <label className="block">
          <FieldLabel>Tautan</FieldLabel>
          <input
            value={href}
            placeholder={hrefDef}
            onChange={(e) => onHref(e.target.value)}
            className={inputCls + " font-mono text-[13px]"}
          />
        </label>
      </div>
    </fieldset>
  );
}

export function Square({
  label,
  className,
  children,
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cn(
        "inline-flex h-11 w-9 items-center justify-center text-ink-soft transition-colors hover:bg-bone hover:text-ink disabled:opacity-25 disabled:hover:bg-transparent",
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
}

export function SaveBar({
  dirty,
  state,
  updatedAt,
  onDiscard,
  preview = { href: "/", label: "Lihat beranda" },
}: {
  dirty: boolean;
  state: ContentSaveState;
  updatedAt: string | null;
  onDiscard: () => void;
  preview?: { href: string; label: string };
}) {
  const { pending } = useFormStatus();
  const when = useMemo(() => {
    const d = state?.ok && state.at ? new Date(state.at) : updatedAt ? new Date(updatedAt) : null;
    return d?.toLocaleString("id-ID", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  }, [state, updatedAt]);

  return (
    <div className="sticky bottom-0 z-10 -mx-5 mt-12 border-t border-line bg-paper/95 px-5 py-3 backdrop-blur-sm sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="text-[13px]" aria-live="polite">
          {state && !state.ok ? (
            <span className="text-brand">{state.message}</span>
          ) : dirty ? (
            <span className="text-ink">Ada perubahan yang belum disimpan.</span>
          ) : state?.ok ? (
            <span className="inline-flex items-center gap-1.5 text-ink">
              <Check className="h-3.5 w-3.5 text-brand" />
              Tersimpan dan sudah tayang.
            </span>
          ) : (
            <span className="text-ink-soft">{when ? `Terakhir diubah ${when}` : "Masih memakai teks bawaan."}</span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <a
            href={preview.href}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-11 items-center gap-1.5 px-3 text-sm text-ink-soft hover:text-ink"
          >
            {preview.label}
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
          {dirty && (
            <button
              type="button"
              onClick={onDiscard}
              disabled={pending}
              className="inline-flex h-11 items-center border border-line px-4 text-sm hover:bg-bone"
            >
              Batalkan
            </button>
          )}
          <Button type="submit" size="md" variant="primary" disabled={!dirty || pending}>
            {pending ? "Menyimpan…" : "Simpan & tayangkan"}
          </Button>
        </div>
      </div>
    </div>
  );
}
