"use client";

import { useEffect, useId, useState } from "react";
import { Loader2, Tag, X } from "lucide-react";
import { useCart } from "@/lib/cart";
import { useLocale } from "@/lib/locale-provider";
import { formatIDR } from "@/lib/utils";
import { previewPromo, type PromoPreview } from "@/app/(shop)/checkout/actions";

type PromoState =
  | { status: "none" }
  | { status: "checking" }
  | { status: "applied"; code: string; discount: number }
  | { status: "rejected"; preview: Extract<PromoPreview, { ok: false }> };

/**
 * The applied code lives in the cart store; its discount always comes from the server
 * and is re-checked whenever the cart changes (a minimum spend can stop being met).
 */
export function usePromo(): PromoState {
  const lines = useCart((s) => s.lines);
  const code = useCart((s) => s.promoCode);
  const [state, setState] = useState<PromoState>({ status: "none" });
  const key = lines.map((l) => `${l.id}:${l.qty}`).join(",");

  useEffect(() => {
    if (!code) {
      setState({ status: "none" });
      return;
    }
    let live = true;
    setState({ status: "checking" });
    previewPromo(
      code,
      useCart.getState().lines.map((l) => ({ id: l.id, qty: l.qty })),
    )
      .then((res) => {
        if (!live) return;
        setState(res.ok ? { status: "applied", code: res.code, discount: res.discount } : { status: "rejected", preview: res });
      })
      .catch(() => live && setState({ status: "none" }));
    return () => {
      live = false;
    };
  }, [code, key]);

  return state;
}

export function promoMessage(
  preview: { reason: Extract<PromoPreview, { ok: false }>["reason"]; minSubtotal?: number },
  locale: "id" | "en",
) {
  const id = locale === "id";
  switch (preview.reason) {
    case "min_subtotal":
      return id
        ? `Kode ini berlaku untuk belanja minimal ${formatIDR(preview.minSubtotal ?? 0)}.`
        : `This code needs a minimum spend of ${formatIDR(preview.minSubtotal ?? 0)}.`;
    case "limit_reached":
      return id ? "Kuota kode ini sudah habis." : "This code has been used up.";
    case "not_started":
      return id ? "Kode ini belum bisa dipakai." : "This code isn't active yet.";
    case "inactive":
    case "expired":
      return id ? "Kode ini sudah tidak berlaku." : "This code has ended.";
    case "empty":
      return id ? "Tambahkan produk dulu untuk memakai kode." : "Add a product first to use a code.";
    default:
      return id ? "Kode tidak ditemukan. Cek lagi ejaannya." : "We don't know that code. Check the spelling.";
  }
}

export function PromoField({ state }: { state: PromoState }) {
  const { t, locale } = useLocale();
  const id = locale === "id";
  const setPromo = useCart((s) => s.setPromo);
  const code = useCart((s) => s.promoCode);
  const [draft, setDraft] = useState("");
  const inputId = useId();
  const msgId = `${inputId}-msg`;

  if (code && state.status !== "rejected") {
    return (
      <div className="flex min-h-11 items-center justify-between gap-3 border-b border-line text-sm">
        <span className="inline-flex items-center gap-2">
          <Tag className="h-4 w-4 text-brand" aria-hidden />
          <span className="font-medium tracking-wide">{code}</span>
          {state.status === "checking" && <Loader2 className="h-3.5 w-3.5 animate-spin text-ink-soft" aria-hidden />}
          {state.status === "applied" && (
            <span className="text-brand">
              {id ? "terpasang" : "applied"}
            </span>
          )}
        </span>
        <button
          type="button"
          onClick={() => setPromo(null)}
          className="inline-flex h-11 items-center gap-1 text-ink-soft hover:text-brand"
        >
          <X className="h-3.5 w-3.5" aria-hidden />
          {id ? "Hapus" : "Remove"}
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const next = draft.trim().toUpperCase();
        if (next) setPromo(next);
      }}
    >
      <label htmlFor={inputId} className="eyebrow text-ink-soft block mb-2">
        {t.cart.voucher}
      </label>
      <div className="flex items-center border-b border-ink/20 focus-within:border-brand transition-colors">
        <Tag className="h-4 w-4 text-ink-soft mr-2" aria-hidden />
        <input
          id={inputId}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          aria-describedby={state.status === "rejected" ? msgId : undefined}
          aria-invalid={state.status === "rejected" || undefined}
          className="flex-1 min-w-0 bg-transparent h-11 text-sm outline-none uppercase tracking-wide placeholder:normal-case placeholder:tracking-normal placeholder:text-ink-soft"
          placeholder={id ? "Masukkan kode" : "Enter code"}
        />
        <button type="submit" className="h-11 px-2 text-sm font-medium text-brand hover:text-brand-ink">
          {t.cart.apply}
        </button>
      </div>
      {state.status === "rejected" && (
        <p id={msgId} role="alert" className="mt-2 text-sm text-brand">
          {promoMessage(state.preview, locale)}
        </p>
      )}
    </form>
  );
}
