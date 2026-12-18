"use client";

import { useEffect, useRef, useState } from "react";
import { useFormState, useFormStatus } from "react-dom";
import { ArrowDown, ArrowUp, Check, Loader2, Plus, Save, Trash2 } from "lucide-react";
import { savePromoBar, type PromoSaveState } from "@/app/(admin)/admin/settings/actions";
import { PROMO_LIMITS, type PromoBarContent, type PromoMessage } from "@/lib/site-chrome";
import { cn } from "@/lib/utils";

const input =
  "w-full h-10 px-3 bg-paper border border-line text-[13px] focus:outline-none focus:border-ink/30 transition-colors";
const iconBtn =
  "inline-flex h-8 w-8 items-center justify-center border border-line text-ink-soft transition-colors hover:bg-bone hover:text-ink disabled:opacity-30 disabled:hover:bg-transparent";

type Row = PromoMessage & { key: number };

/** The messages that rotate in the strip above the shop header, in order. */
export function PromoBarForm({ initial }: { initial: PromoBarContent }) {
  const [state, action] = useFormState<PromoSaveState, FormData>(savePromoBar, null);
  const next = useRef(initial.messages.length);
  const [enabled, setEnabled] = useState(initial.enabled);
  const [rows, setRows] = useState<Row[]>(() => initial.messages.map((m, i) => ({ ...m, key: i })));

  // After a save, show what the server kept (blank rows dropped, links normalised).
  useEffect(() => {
    if (state?.ok && state.content) {
      setRows(state.content.messages.map((m, i) => ({ ...m, key: next.current + i })));
      next.current += state.content.messages.length;
    }
  }, [state]);

  const update = (key: number, patch: Partial<PromoMessage>) => setRows((rs) => rs.map((r) => (r.key === key ? { ...r, ...patch } : r)));
  const move = (i: number, d: -1 | 1) =>
    setRows((rs) => {
      const out = [...rs];
      [out[i], out[i + d]] = [out[i + d], out[i]];
      return out;
    });
  const add = () => setRows((rs) => [...rs, { id: "", en: "", href: "", key: next.current++ }]);
  const remove = (key: number) => setRows((rs) => rs.filter((r) => r.key !== key));

  const badRow = state?.ok === false ? state.row : undefined;

  return (
    <form action={action} noValidate className="space-y-5">
      <input type="hidden" name="messages" value={JSON.stringify(rows.map(({ id, en, href }) => ({ id, en, href })))} />

      <label className="flex items-start gap-3">
        <input
          type="checkbox"
          name="enabled"
          checked={enabled}
          onChange={(e) => setEnabled(e.target.checked)}
          className="mt-0.5 h-4 w-4 accent-brand"
        />
        <span>
          <span className="block text-[13px] text-ink">Tampilkan promo bar</span>
          <span className="block text-[11px] text-ink-soft">Strip merah di atas menu, di semua halaman toko. Pesan bergantian tiap 2 detik.</span>
        </span>
      </label>

      <ol className={cn("space-y-3", !enabled && "opacity-60")}>
        {rows.map((r, i) => (
          <li key={r.key} className={cn("border bg-bone/30 p-3", badRow === i + 1 ? "border-brand" : "border-line")}>
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-ink-soft">Pesan {i + 1}</span>
              <div className="flex items-center gap-1">
                <button type="button" className={iconBtn} onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Naikkan pesan ${i + 1}`}>
                  <ArrowUp className="h-3.5 w-3.5" aria-hidden />
                </button>
                <button type="button" className={iconBtn} onClick={() => move(i, 1)} disabled={i === rows.length - 1} aria-label={`Turunkan pesan ${i + 1}`}>
                  <ArrowDown className="h-3.5 w-3.5" aria-hidden />
                </button>
                <button type="button" className={iconBtn} onClick={() => remove(r.key)} aria-label={`Hapus pesan ${i + 1}`}>
                  <Trash2 className="h-3.5 w-3.5" aria-hidden />
                </button>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <Field label="Teks Indonesia" count={`${r.id.length}/${PROMO_LIMITS.text}`}>
                <input
                  value={r.id}
                  onChange={(e) => update(r.key, { id: e.target.value })}
                  maxLength={PROMO_LIMITS.text}
                  placeholder="Contoh: Gratis ongkir min. belanja Rp150.000"
                  aria-label={`Pesan ${i + 1}, teks Indonesia`}
                  className={input}
                />
              </Field>
              <Field label="Teks Inggris" hint="Opsional. Kosong = teks Indonesia." count={`${r.en.length}/${PROMO_LIMITS.text}`}>
                <input
                  value={r.en}
                  onChange={(e) => update(r.key, { en: e.target.value })}
                  maxLength={PROMO_LIMITS.text}
                  placeholder="Example: Free shipping over Rp150,000"
                  aria-label={`Pesan ${i + 1}, teks Inggris`}
                  className={input}
                />
              </Field>
              <Field label="Link" hint="Opsional. Halaman di situs ini (/products) atau https://…" className="md:col-span-2">
                <input
                  value={r.href}
                  onChange={(e) => update(r.key, { href: e.target.value })}
                  maxLength={PROMO_LIMITS.href}
                  placeholder="/products"
                  inputMode="url"
                  aria-label={`Pesan ${i + 1}, link`}
                  className={input}
                />
              </Field>
            </div>
          </li>
        ))}
      </ol>

      {rows.length === 0 && <p className="text-[13px] text-ink-soft">Belum ada pesan. Tambahkan minimal satu supaya promo bar tampil.</p>}

      <button
        type="button"
        onClick={add}
        disabled={rows.length >= PROMO_LIMITS.messages}
        className="inline-flex h-9 items-center gap-1.5 border border-dashed border-line px-4 text-[13px] text-ink-muted transition-colors hover:bg-bone hover:text-ink disabled:opacity-40"
      >
        <Plus className="h-3.5 w-3.5" aria-hidden />
        Tambah pesan
        <span className="text-ink-soft tabular-nums">
          ({rows.length}/{PROMO_LIMITS.messages})
        </span>
      </button>

      <div className="flex flex-wrap items-center gap-4 border-t border-line pt-4">
        <SaveButton label="Simpan promo bar" />
        <Status state={state} />
      </div>
    </form>
  );
}

export function Status({ state }: { state: { ok: boolean; message: string } | null }) {
  if (!state) return null;
  return (
    <span role={state.ok ? "status" : "alert"} className={cn("inline-flex items-center gap-1.5 text-[13px]", state.ok ? "text-ink-muted" : "text-brand")}>
      {state.ok && <Check className="h-3.5 w-3.5 text-brand" aria-hidden />}
      {state.message}
    </span>
  );
}

export function SaveButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex h-9 items-center gap-1.5 bg-brand px-4 text-[13px] text-paper transition-colors hover:bg-brand-ink disabled:opacity-60"
    >
      {pending ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden /> : <Save className="h-3.5 w-3.5" aria-hidden />}
      {pending ? "Menyimpan…" : label}
    </button>
  );
}

function Field({ label, hint, count, className, children }: { label: string; hint?: string; count?: string; className?: string; children: React.ReactNode }) {
  return (
    <div className={className}>
      <span className="mb-1.5 flex items-center justify-between text-[11px] font-medium uppercase tracking-[0.18em] text-ink-soft">
        {label}
        {count && <span className="font-normal normal-case tracking-normal tabular-nums">{count}</span>}
      </span>
      {children}
      {hint && <span className="mt-1.5 block text-[11px] text-ink-soft">{hint}</span>}
    </div>
  );
}
