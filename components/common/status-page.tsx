"use client";

import Link from "next/link";
import { ArrowRight, RotateCcw } from "lucide-react";
import { useLocale } from "@/lib/locale-provider";
import { useSiteContact } from "@/components/common/site-contact";
import { WhatsAppIcon } from "@/components/common/social-icons";
import { waLink } from "@/lib/site-chrome";

const COPY = {
  notFound: {
    id: {
      eyebrow: "404 · Halaman tidak ditemukan",
      title: "Halaman ini tidak ada,",
      accent: "tapi kulitmu tetap butuh perhatian.",
      body: "Mungkin link-nya salah ketik, atau produknya sudah tidak dijual. Coba lihat katalog, atau tanya kami langsung.",
    },
    en: {
      eyebrow: "404 · Page not found",
      title: "This page doesn't exist,",
      accent: "but your skin still needs some care.",
      body: "The link may be mistyped, or the product is no longer sold. Browse the catalogue, or ask us directly.",
    },
  },
  error: {
    id: {
      eyebrow: "Ada yang tidak beres",
      title: "Halaman ini gagal dimuat.",
      accent: "Bukan salahmu.",
      body: "Coba muat ulang. Kalau masih gagal, kabari kami lewat WhatsApp dan sebutkan halaman yang kamu buka.",
    },
    en: {
      eyebrow: "Something went wrong",
      title: "This page failed to load.",
      accent: "It's not your fault.",
      body: "Try again. If it keeps failing, message us on WhatsApp and tell us which page you were on.",
    },
  },
};

/** Shop-styled 404 and error screens: what happened, and the ways forward. */
export function StatusPage({ kind, onRetry, digest }: { kind: "notFound" | "error"; onRetry?: () => void; digest?: string }) {
  const { locale } = useLocale();
  const en = locale === "en";
  const c = COPY[kind][en ? "en" : "id"];
  const { whatsapp } = useSiteContact();
  const waText = en
    ? `Hi Prettywell, a page on the website isn't working${digest ? ` (code ${digest})` : ""}.`
    : `Halo Prettywell, ada halaman di website yang tidak bisa dibuka${digest ? ` (kode ${digest})` : ""}.`;

  return (
    <section className="container-bleed py-20 md:py-28">
      <div className="max-w-2xl">
        <p className="eyebrow text-brand">{c.eyebrow}</p>
        <h1 className="mt-4 font-display text-4xl leading-[1.05] tracking-tight balance md:text-6xl">
          {c.title} <span className="italic font-light text-brand">{c.accent}</span>
        </h1>
        <p className="mt-5 max-w-prose text-[17px] leading-relaxed text-ink-muted pretty">{c.body}</p>

        <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-4">
          {kind === "error" && onRetry ? (
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex h-12 items-center gap-2 rounded-full bg-brand px-6 text-sm font-medium text-paper transition-colors hover:bg-brand-ink"
            >
              <RotateCcw className="h-4 w-4" aria-hidden />
              {en ? "Try again" : "Coba lagi"}
            </button>
          ) : (
            <Link
              href="/products"
              className="inline-flex h-12 items-center gap-2 rounded-full bg-brand px-6 text-sm font-medium text-paper transition-colors hover:bg-brand-ink"
            >
              {en ? "See all products" : "Lihat semua produk"}
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          )}
          <Link href="/" className="text-sm text-ink link-underline">
            {en ? "Back to home" : "Kembali ke beranda"}
          </Link>
          <a
            href={waLink(whatsapp, waText)}
            target="_blank"
            rel="noreferrer noopener"
            className="inline-flex items-center gap-2 text-sm text-ink-muted transition-colors hover:text-brand"
          >
            <WhatsAppIcon className="h-4 w-4" />
            {en ? "Ask on WhatsApp" : "Tanya di WhatsApp"}
          </a>
        </div>
        {digest && <p className="mt-10 text-xs text-ink-soft tabular-nums">{en ? "Error code" : "Kode error"}: {digest}</p>}
      </div>
    </section>
  );
}
