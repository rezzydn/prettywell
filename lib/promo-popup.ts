/**
 * The promotion pop-up on the homepage (Pengaturan → Pop-up promo). Client-safe.
 * Each visitor sees it once per `version`; saving with "show again" bumps the version.
 */
import type { L } from "@/lib/home-content";
import { cleanHref } from "@/lib/site-chrome";

export const POPUP_KEY = "site:popup";

export type PromoPopup = {
  enabled: boolean;
  /** Bumped when admin asks to show it again to people who already saw it. */
  version: number;
  /** Asset key or URL; blank = no picture. */
  image: string;
  eyebrow: L;
  title: L;
  body: L;
  /** Promo code shown with a copy button; blank = none. */
  code: string;
  ctaLabel: L;
  /** "/products" or https://…; blank = the button just closes the pop-up. */
  ctaHref: string;
  /** Seconds after the homepage loads. */
  delay: number;
};

export const POPUP_LIMITS = { eyebrow: 40, title: 80, body: 220, cta: 30, code: 30, delayMax: 30 } as const;

export const POPUP_DEFAULTS: PromoPopup = {
  enabled: true,
  version: 1,
  image: "products/ceramon-tube-50ml.webp",
  eyebrow: { id: "Hadiah selamat datang", en: "A welcome gift" },
  title: { id: "Potongan Rp15.000 untuk belanjamu", en: "Rp15,000 off your order" },
  body: {
    id: "Masukkan kode ini di keranjang atau saat checkout. Berlaku untuk semua produk.",
    en: "Enter this code in your cart or at checkout. Valid on every product.",
  },
  code: "ONGR01",
  ctaLabel: { id: "Belanja sekarang", en: "Shop now" },
  ctaHref: "/products",
  delay: 2,
};

const text = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, max) : "");
const lang = (v: unknown, max: number, fallback: L): L => {
  if (!v || typeof v !== "object") return fallback;
  const o = v as Record<string, unknown>;
  return { id: text(o.id, max), en: text(o.en, max) };
};

/** "ongr 01" → "ONGR01"; letters, digits, - and _ only. */
export const cleanCode = (v: string) => v.toUpperCase().replace(/[^A-Z0-9_-]/g, "").slice(0, POPUP_LIMITS.code);

export function resolvePromoPopup(raw: unknown): PromoPopup {
  if (!raw || typeof raw !== "object") return POPUP_DEFAULTS;
  const r = raw as Record<string, unknown>;
  const d = POPUP_DEFAULTS;
  const delay = Number(r.delay);
  return {
    enabled: r.enabled === true,
    version: Number.isInteger(r.version) && (r.version as number) > 0 ? (r.version as number) : 1,
    image: text(r.image, 300),
    eyebrow: lang(r.eyebrow, POPUP_LIMITS.eyebrow, d.eyebrow),
    title: lang(r.title, POPUP_LIMITS.title, d.title),
    body: lang(r.body, POPUP_LIMITS.body, d.body),
    code: cleanCode(text(r.code, POPUP_LIMITS.code)),
    ctaLabel: lang(r.ctaLabel, POPUP_LIMITS.cta, d.ctaLabel),
    ctaHref: cleanHref(text(r.ctaHref, 200)) ?? "",
    delay: Number.isFinite(delay) ? Math.min(POPUP_LIMITS.delayMax, Math.max(0, Math.round(delay))) : d.delay,
  };
}

/** Pick the visitor's language, falling back to Indonesian when English is blank. */
export const pickL = (v: L, en: boolean) => (en && v.en ? v.en : v.id);
