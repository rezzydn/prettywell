"use client";

import { useEffect, useState } from "react";
import { useFormState } from "react-dom";
import { ExternalLink, Trash2 } from "lucide-react";
import { savePromoPopup, type PopupSaveState } from "@/app/(admin)/admin/settings/actions";
import { POPUP_LIMITS, type PromoPopup } from "@/lib/promo-popup";
import { assetUrl } from "@/lib/assets";
import { ImageField } from "@/components/admin/image-field";
import { SaveButton, Status } from "@/components/admin/promo-bar-form";
import { cn } from "@/lib/utils";

const input =
  "w-full h-10 px-3 bg-paper border border-line text-[13px] focus:outline-none focus:border-ink/30 transition-colors";
const label = "mb-1.5 flex items-center justify-between text-[11px] font-medium uppercase tracking-[0.18em] text-ink-soft";

type Pair = "eyebrow" | "title" | "body" | "cta";
const PAIRS: { key: Pair; label: string; max: number; multiline?: boolean; hint?: string }[] = [
  { key: "eyebrow", label: "Label kecil", max: POPUP_LIMITS.eyebrow },
  { key: "title", label: "Judul", max: POPUP_LIMITS.title },
  { key: "body", label: "Paragraf", max: POPUP_LIMITS.body, multiline: true },
  { key: "cta", label: "Teks tombol", max: POPUP_LIMITS.cta },
];

/** Promotion dialog shown once per visitor on the homepage. */
export function PromoPopupForm({ initial }: { initial: PromoPopup }) {
  const [state, action] = useFormState<PopupSaveState, FormData>(savePromoPopup, null);
  const [p, setP] = useState(initial);
  const [showAgain, setShowAgain] = useState(false);

  useEffect(() => {
    if (state?.ok && state.popup) {
      setP(state.popup);
      setShowAgain(false);
    }
  }, [state]);

  const lang = (k: Pair) => (k === "cta" ? p.ctaLabel : p[k]);
  const setLang = (k: Pair, l: "id" | "en", v: string) =>
    setP((cur) => (k === "cta" ? { ...cur, ctaLabel: { ...cur.ctaLabel, [l]: v } } : { ...cur, [k]: { ...cur[k], [l]: v } }));
  const bad = (f: string) => state?.ok === false && state.field === f;

  return (
    <form action={action} noValidate className="space-y-5">
      <input type="hidden" name="image" value={p.image} />

      <div className="flex flex-wrap items-start justify-between gap-4">
        <label className="flex items-start gap-3">
          <input
            type="checkbox"
            name="enabled"
            checked={p.enabled}
            onChange={(e) => setP({ ...p, enabled: e.target.checked })}
            className="mt-0.5 h-4 w-4 accent-brand"
          />
          <span>
            <span className="block text-[13px] text-ink">Tampilkan pop-up di beranda</span>
            <span className="block text-[11px] text-ink-soft">Muncul di tengah layar, sekali untuk setiap pengunjung.</span>
          </span>
        </label>
        <a
          href="/?popup=preview"
          target="_blank"
          rel="noreferrer"
          className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line px-4 text-[13px] text-ink-muted transition-colors hover:bg-bone hover:text-ink"
        >
          Pratinjau di beranda
          <ExternalLink className="h-3.5 w-3.5" aria-hidden />
        </a>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-[220px_minmax(0,1fr)]">
        <div>
          <span className={label}>Gambar</span>
          <ImageField folder="home" url={p.image ? assetUrl(p.image) : null} onChange={(key) => setP({ ...p, image: key })} aspect="aspect-[4/5]" label="Gambar" />
          {p.image && (
            <button
              type="button"
              onClick={() => setP({ ...p, image: "" })}
              className="mt-2 inline-flex items-center gap-1.5 text-[12px] text-ink-soft hover:text-brand"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden />
              Tanpa gambar
            </button>
          )}
        </div>

        <div className="space-y-4">
          {PAIRS.map((f) => (
            <div key={f.key} className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {(["id", "en"] as const).map((l) => {
                const name = `${f.key}${l === "id" ? "Id" : "En"}`;
                const value = lang(f.key)[l];
                const props = {
                  name,
                  value,
                  maxLength: f.max,
                  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setLang(f.key, l, e.target.value),
                  "aria-invalid": bad(name) || undefined,
                };
                return (
                  <label key={l} className="block">
                    <span className={label}>
                      {f.label} {l === "id" ? "(ID)" : "(EN)"}
                      <span className="font-normal normal-case tracking-normal tabular-nums">
                        {value.length}/{f.max}
                      </span>
                    </span>
                    {f.multiline ? (
                      <textarea {...props} rows={3} className={cn(input, "h-auto py-2 leading-relaxed", bad(name) && "border-brand")} />
                    ) : (
                      <input {...props} className={cn(input, bad(name) && "border-brand")} />
                    )}
                    {l === "en" && <span className="mt-1 block text-[11px] text-ink-soft">Kosong = pakai teks Indonesia.</span>}
                  </label>
                );
              })}
            </div>
          ))}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_1fr_120px]">
            <label className="block">
              <span className={label}>Kode promo</span>
              <input
                name="code"
                value={p.code}
                onChange={(e) => setP({ ...p, code: e.target.value.toUpperCase() })}
                maxLength={POPUP_LIMITS.code}
                placeholder="ONGR01"
                className={cn(input, "font-mono tracking-wider")}
              />
              <span className="mt-1 block text-[11px] text-ink-soft">Opsional. Ada tombol salin. Buat kodenya di menu Diskon.</span>
            </label>
            <label className="block">
              <span className={label}>Link tombol</span>
              <input
                name="ctaHref"
                value={p.ctaHref}
                onChange={(e) => setP({ ...p, ctaHref: e.target.value })}
                placeholder="/products"
                inputMode="url"
                aria-invalid={bad("ctaHref") || undefined}
                className={cn(input, bad("ctaHref") && "border-brand")}
              />
              <span className="mt-1 block text-[11px] text-ink-soft">Kosong = tombol hanya menutup pop-up.</span>
            </label>
            <label className="block">
              <span className={label}>Jeda (detik)</span>
              <input
                name="delay"
                type="number"
                min={0}
                max={POPUP_LIMITS.delayMax}
                value={p.delay}
                onChange={(e) => setP({ ...p, delay: Number(e.target.value) })}
                aria-invalid={bad("delay") || undefined}
                className={cn(input, "tabular-nums", bad("delay") && "border-brand")}
              />
            </label>
          </div>
        </div>
      </div>

      <label className="flex items-start gap-3 border-t border-line pt-4">
        <input type="checkbox" name="showAgain" checked={showAgain} onChange={(e) => setShowAgain(e.target.checked)} className="mt-0.5 h-4 w-4 accent-brand" />
        <span>
          <span className="block text-[13px] text-ink">Tampilkan lagi ke pengunjung yang sudah pernah melihat</span>
          <span className="block text-[11px] text-ink-soft">Centang saat memulai promo baru. Biarkan kosong kalau hanya memperbaiki teks.</span>
        </span>
      </label>

      <div className="flex flex-wrap items-center gap-4 border-t border-line pt-4">
        <SaveButton label="Simpan pop-up" />
        <Status state={state} />
        {state?.ok && state.note && <span className="w-full text-[12px] text-[oklch(55%_0.13_60)]">{state.note}</span>}
      </div>
    </form>
  );
}
