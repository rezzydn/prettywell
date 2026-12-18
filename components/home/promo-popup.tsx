"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Copy, X } from "lucide-react";
import { useLocale } from "@/lib/locale-provider";
import { assetUrl } from "@/lib/assets";
import { pickL, type PromoPopup as Popup } from "@/lib/promo-popup";

const SEEN_KEY = "pw.popup";

function seenVersion(): number {
  try {
    return Number(localStorage.getItem(SEEN_KEY)) || 0;
  } catch {
    return 0;
  }
}
function markSeen(v: number) {
  try {
    localStorage.setItem(SEEN_KEY, String(v));
  } catch {
    /* private mode: it may show again next visit, which is fine */
  }
}

/**
 * Centered promotion dialog on the homepage, once per visitor per campaign version.
 * Native <dialog>: focus is kept inside, Esc closes, and the page behind is inert.
 * `preview` (admin, ?popup=preview) shows it regardless of what was seen.
 */
export function PromoPopup({ popup, preview = false }: { popup: Popup; preview?: boolean }) {
  const { locale } = useLocale();
  const en = locale === "en";
  const ref = useRef<HTMLDialogElement>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!preview && seenVersion() >= popup.version) return;
    const t = window.setTimeout(
      () => {
        const d = ref.current;
        if (!d || d.open) return;
        d.showModal();
        // Counted as seen once shown, so it never comes back for this campaign.
        if (!preview) markSeen(popup.version);
      },
      preview ? 300 : popup.delay * 1000,
    );
    return () => window.clearTimeout(t);
  }, [popup.version, popup.delay, preview]);

  const close = () => ref.current?.close();

  const codeRef = useRef<HTMLSpanElement>(null);
  const copy = async () => {
    let ok = false;
    try {
      await navigator.clipboard.writeText(popup.code);
      ok = true;
    } catch {
      // Older browsers or a blocked clipboard: select the code and use the legacy copy.
      const el = codeRef.current;
      const sel = window.getSelection();
      if (el && sel) {
        const range = document.createRange();
        range.selectNodeContents(el);
        sel.removeAllRanges();
        sel.addRange(range);
        ok = document.execCommand("copy");
      }
    }
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  const title = pickL(popup.title, en);
  const eyebrow = pickL(popup.eyebrow, en);
  const body = pickL(popup.body, en);
  const cta = pickL(popup.ctaLabel, en) || (en ? "Shop now" : "Belanja sekarang");
  const external = /^https:/.test(popup.ctaHref);
  const ctaClass =
    "inline-flex h-12 items-center justify-center gap-2 rounded-full bg-brand px-6 text-sm font-medium text-paper transition-colors hover:bg-brand-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2";

  return (
    <dialog
      ref={ref}
      aria-labelledby="promo-popup-title"
      // A click on the backdrop lands on the <dialog> itself, not its content.
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-[44rem] overflow-visible bg-transparent p-0 text-ink backdrop:bg-ink/55 open:animate-pop motion-reduce:open:animate-fade backdrop:animate-fade"
    >
      <div className="relative grid overflow-hidden rounded-3xl bg-paper shadow-soft sm:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <button
          type="button"
          onClick={close}
          aria-label={en ? "Close" : "Tutup"}
          className="absolute right-3 top-3 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full bg-paper/90 text-ink-muted transition-colors hover:bg-bone hover:text-ink"
        >
          <X className="h-4 w-4" aria-hidden />
        </button>

        {popup.image && (
          <div className="relative h-44 bg-brand-tint sm:h-auto sm:min-h-[22rem]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={assetUrl(popup.image)} alt="" className="absolute inset-0 h-full w-full object-cover" />
          </div>
        )}

        <div className={popup.image ? "p-6 sm:p-8" : "p-7 sm:col-span-2 sm:p-10"}>
          {eyebrow && <p className="eyebrow pr-10 text-brand">{eyebrow}</p>}
          <h2 id="promo-popup-title" className="mt-3 pr-8 font-display text-3xl leading-[1.08] tracking-tight balance sm:text-[2.1rem]">
            {title}
          </h2>
          {body && <p className="mt-3 text-[15px] leading-relaxed text-ink-muted pretty">{body}</p>}

          {popup.code && (
            <div className="mt-6 flex items-stretch rounded-xl border border-dashed border-brand/50 bg-brand-tint/60">
              <span ref={codeRef} className="flex flex-1 items-center px-4 font-mono text-lg tracking-[0.12em] text-brand-ink select-all">{popup.code}</span>
              <button
                type="button"
                onClick={copy}
                className="inline-flex min-w-[6.5rem] items-center justify-center gap-1.5 border-l border-dashed border-brand/50 px-4 text-sm font-medium text-brand transition-colors hover:bg-brand/10"
              >
                {copied ? <Check className="h-4 w-4" aria-hidden /> : <Copy className="h-4 w-4" aria-hidden />}
                <span aria-live="polite">{copied ? (en ? "Copied" : "Tersalin") : en ? "Copy" : "Salin"}</span>
              </button>
            </div>
          )}

          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
            {!popup.ctaHref ? (
              <button type="button" onClick={close} className={ctaClass}>
                {cta}
              </button>
            ) : external ? (
              <a href={popup.ctaHref} target="_blank" rel="noreferrer noopener" onClick={close} className={ctaClass}>
                {cta}
                <ArrowRight className="h-4 w-4" aria-hidden />
              </a>
            ) : (
              <Link href={popup.ctaHref} onClick={close} className={ctaClass}>
                {cta}
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
            )}
            <button type="button" onClick={close} className="text-sm text-ink-soft link-underline hover:text-ink">
              {en ? "Maybe later" : "Nanti saja"}
            </button>
          </div>
        </div>
      </div>
    </dialog>
  );
}
