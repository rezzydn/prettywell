/**
 * Promo bar (top of every shop page) and footer social links, edited in Pengaturan.
 * Client-safe: types, defaults and validation only. Loaders live in lib/site-content.
 */

export const PROMO_KEY = "site:promo";
export const SOCIAL_KEY = "site:social";

// ── Promo bar ────────────────────────────────────────────────

/** `en` blank = the Indonesian text is shown in English too. `href` blank = plain text. */
export type PromoMessage = { id: string; en: string; href: string };
export type PromoBarContent = { enabled: boolean; messages: PromoMessage[] };

export const PROMO_LIMITS = { messages: 6, text: 90, href: 200 } as const;

export const PROMO_DEFAULTS: PromoBarContent = {
  enabled: true,
  messages: [
    { id: "Potongan Rp15.000 pakai kode ONGR01", en: "Rp15,000 off with code ONGR01", href: "" },
    { id: "Harga resmi, langsung dari brand", en: "Official price, straight from the brand", href: "" },
    { id: "Konsultasi gratis, Senin–Sabtu 09.00–16.00 WIB", en: "Free consultations, Mon–Sat 9am–4pm WIB", href: "" },
  ],
};

const str = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, max) : "");

/**
 * A link target the bar may use: a path on this site ("/products") or an https URL.
 * Returns "" for blank, null for anything else (javascript:, http:, relative junk).
 */
export function cleanHref(v: string): string | null {
  const s = v.trim();
  if (!s) return "";
  if (s.length > PROMO_LIMITS.href) return null;
  if (/^\/(?!\/)[^\s]*$/.test(s)) return s;
  try {
    const u = new URL(s);
    return u.protocol === "https:" ? u.toString() : null;
  } catch {
    return null;
  }
}

/** Stored value → content. Missing row = defaults; a saved empty list stays empty. */
export function resolvePromoBar(raw: unknown): PromoBarContent {
  if (!raw || typeof raw !== "object") return PROMO_DEFAULTS;
  const r = raw as { enabled?: unknown; messages?: unknown };
  const messages = (Array.isArray(r.messages) ? r.messages : [])
    .map((m) => {
      const o = (m ?? {}) as Record<string, unknown>;
      return { id: str(o.id, PROMO_LIMITS.text), en: str(o.en, PROMO_LIMITS.text), href: cleanHref(str(o.href, PROMO_LIMITS.href)) ?? "" };
    })
    .filter((m) => m.id)
    .slice(0, PROMO_LIMITS.messages);
  return { enabled: r.enabled !== false, messages };
}

// ── Social links ─────────────────────────────────────────────

export const SOCIALS = [
  { key: "instagram", label: "Instagram", hosts: ["instagram.com"], example: "https://instagram.com/prettywell.co" },
  { key: "tiktok", label: "TikTok", hosts: ["tiktok.com"], example: "https://www.tiktok.com/@prettywell.co" },
  { key: "facebook", label: "Facebook", hosts: ["facebook.com", "fb.com", "fb.me"], example: "https://facebook.com/prettywell" },
  { key: "x", label: "X", hosts: ["x.com", "twitter.com"], example: "https://x.com/prettywell_co" },
  { key: "youtube", label: "YouTube", hosts: ["youtube.com", "youtu.be"], example: "https://youtube.com/@prettywell" },
] as const;

export type SocialKey = (typeof SOCIALS)[number]["key"];
/** Blank = that icon is hidden. */
export type SocialLinks = Record<SocialKey, string>;

export const SOCIAL_DEFAULTS: SocialLinks = {
  instagram: "https://instagram.com/prettywell.co",
  tiktok: "https://www.tiktok.com/@prettywell.co",
  facebook: "https://m.facebook.com/profile.php?id=100084748743858",
  x: "https://x.com/prettywell_co",
  youtube: "",
};

/**
 * "" for blank; the https URL if it points at that network (a missing https:// is added);
 * null otherwise, so an Instagram link pasted into the TikTok field is caught.
 */
export function cleanSocialUrl(key: SocialKey, v: string): string | null {
  const s = v.trim();
  if (!s) return "";
  if (s.length > 300) return null;
  try {
    const u = new URL(/^[a-z][a-z0-9+.-]*:/i.test(s) ? s : `https://${s}`);
    if (u.protocol !== "https:") return null;
    const host = u.hostname.toLowerCase();
    const hosts: readonly string[] = SOCIALS.find((x) => x.key === key)?.hosts ?? [];
    if (!hosts.some((h) => host === h || host.endsWith(`.${h}`))) return null;
    return u.toString();
  } catch {
    return null;
  }
}

export function resolveSocialLinks(raw: unknown): SocialLinks {
  if (!raw || typeof raw !== "object") return SOCIAL_DEFAULTS;
  const r = raw as Record<string, unknown>;
  const out = { ...SOCIAL_DEFAULTS };
  for (const s of SOCIALS) {
    if (typeof r[s.key] === "string") out[s.key] = cleanSocialUrl(s.key, r[s.key] as string) ?? "";
  }
  return out;
}

// ── Store contact ────────────────────────────────────────────

export const CONTACT_KEY = "site:contact";

/** The shop's customer-facing WhatsApp and email: footer, Kontak, order and tracking pages. */
export type SiteContact = {
  /** wa.me digits, 62… */
  whatsapp: string;
  email: string;
};

export const CONTACT_DEFAULTS: SiteContact = { whatsapp: "62811354488", email: "halo@prettywell.shop" };

const WA_RE = /^628\d{7,11}$/;
const MAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** "0811 354 488", "+62 811…", "811…" → "62811354488", or null. */
export function normalizeWhatsApp(raw: string): string | null {
  let d = raw.replace(/\D/g, "");
  if (d.startsWith("0")) d = "62" + d.slice(1);
  else if (d.startsWith("8")) d = "62" + d;
  return WA_RE.test(d) ? d : null;
}

/** "62811354488" → "+62 811 354 488" (longer numbers: "+62 812 3456 7890"). */
export function displayWhatsApp(d: string) {
  const local = d.slice(2);
  const mid = local.length <= 9 ? 3 : 4;
  return `+62 ${local.slice(0, 3)} ${local.slice(3, 3 + mid)} ${local.slice(3 + mid)}`.trim();
}

/** "62811354488" → "0811 354 488", the way people type it locally. */
export const localWhatsApp = (d: string) => "0" + displayWhatsApp(d).slice(4);

export const waLink = (d: string, text?: string) => `https://wa.me/${d}${text ? `?text=${encodeURIComponent(text)}` : ""}`;

export const cleanEmail = (v: string) => {
  const s = v.trim().toLowerCase();
  return s.length <= 120 && MAIL_RE.test(s) ? s : null;
};

export function resolveSiteContact(raw: unknown): SiteContact {
  if (!raw || typeof raw !== "object") return CONTACT_DEFAULTS;
  const r = raw as Record<string, unknown>;
  return {
    whatsapp: (typeof r.whatsapp === "string" && normalizeWhatsApp(r.whatsapp)) || CONTACT_DEFAULTS.whatsapp,
    email: (typeof r.email === "string" && cleanEmail(r.email)) || CONTACT_DEFAULTS.email,
  };
}
