/**
 * Editable homepage content (admin → Beranda).
 *
 * The defaults are the copy in lib/i18n.ts. The database stores only what an editor
 * changed (see `compactHomeContent`), so a field left at its default keeps following the
 * dictionary. `resolveHomeContent` merges a stored value over the defaults and ignores
 * anything malformed, so a bad row can never take the homepage down.
 *
 * No server imports here: the admin editor (client) uses the same helpers.
 */
import { dict } from "@/lib/i18n";
import { marketplaces } from "@/lib/data";

export type L = { id: string; en: string };

export const SECTION_KEYS = [
  "finder",
  "range",
  "banner",
  "bundles",
  "assurance",
  "marketplaces",
  "newsletter",
] as const;
export type SectionKey = (typeof SECTION_KEYS)[number];

export const SECTION_LABELS: Record<SectionKey, { name: string; hint: string }> = {
  finder: { name: "Pencari concern", hint: "Pilih masalah kulit, lihat produk yang cocok" },
  range: { name: "Rangkaian produk", hint: "Kartu kategori yang menuju katalog" },
  banner: { name: "Banner fitur", hint: "Banner aktif teratas dari menu Banner" },
  bundles: { name: "Paket bundle", hint: "Produk bertanda bundle" },
  assurance: { name: "Belanja tenang", hint: "Lima poin jaminan" },
  marketplaces: { name: "Marketplace", hint: "Tautan ke toko resmi" },
  newsletter: { name: "Newsletter", hint: "Form langganan email" },
};

export type Heading = { eyebrow: L; title: L; subtitle: L };

export type HomeContent = {
  sections: { key: SectionKey; visible: boolean }[];
  hero: {
    eyebrow: L;
    titleTop: L;
    titleBottom: L;
    subtitle: L;
    primaryLabel: L;
    primaryHref: string;
    secondaryLabel: L;
    secondaryHref: string;
    /** Asset key (see lib/assets.ts) or absolute URL. */
    image: string;
  };
  finder: Heading;
  range: Heading;
  bundle: Heading;
  assurance: { title: L; items: { title: L; body: L }[] };
  marketplaces: { eyebrow: L; title: L; links: { name: string; href: string }[] };
  newsletter: Heading & { cta: L };
};

/** Five assurance points, one per icon in components/home/assurance.tsx. */
export const ASSURANCE_COUNT = 5;

const both = (pick: (h: (typeof dict)["id"]["home"]) => string): L => ({
  id: pick(dict.id.home),
  en: pick(dict.en.home),
});
const heading = (k: "finder" | "range" | "bundle"): Heading => ({
  eyebrow: both((h) => h[k].eyebrow),
  title: both((h) => h[k].title),
  subtitle: both((h) => h[k].subtitle),
});

export const HOME_DEFAULTS: HomeContent = {
  sections: SECTION_KEYS.map((key) => ({ key, visible: true })),
  hero: {
    eyebrow: both((h) => h.eyebrow),
    titleTop: both((h) => h.title[0]),
    titleBottom: both((h) => h.title[1]),
    subtitle: both((h) => h.subtitle),
    primaryLabel: both((h) => h.ctaShop),
    primaryHref: "/products",
    secondaryLabel: both((h) => h.ctaConsult),
    secondaryHref: "/contact",
    image: "hero/prettywell-showcase.webp",
  },
  finder: heading("finder"),
  range: heading("range"),
  bundle: heading("bundle"),
  assurance: {
    title: both((h) => h.assurance.title),
    items: Array.from({ length: ASSURANCE_COUNT }, (_, i) => ({
      title: both((h) => h.assurance.items[i]?.title ?? ""),
      body: both((h) => h.assurance.items[i]?.body ?? ""),
    })),
  },
  marketplaces: {
    eyebrow: both((h) => h.marketplaces.eyebrow),
    title: both((h) => h.marketplaces.title),
    links: marketplaces.filter((m) => m.href && m.href !== "#").map((m) => ({ ...m })),
  },
  newsletter: {
    eyebrow: both((h) => h.newsletter.eyebrow),
    title: both((h) => h.newsletter.title),
    subtitle: both((h) => h.newsletter.subtitle),
    cta: both((h) => h.newsletter.cta),
  },
};

// ----- Validation ------------------------------------------------------------------------

const MAX_TEXT = 600;

/** Internal path (/products) or http(s) URL. Anything else (javascript:, data:) is refused. */
export function safeHref(v: unknown): string | null {
  if (typeof v !== "string") return null;
  const s = v.trim();
  if (/^\/(?!\/)[^\s]*$/.test(s)) return s;
  try {
    const u = new URL(s);
    return u.protocol === "https:" || u.protocol === "http:" ? u.toString() : null;
  } catch {
    return null;
  }
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

function sections(raw: unknown): HomeContent["sections"] | undefined {
  if (!Array.isArray(raw)) return undefined;
  const seen = new Set<SectionKey>();
  const out: HomeContent["sections"] = [];
  for (const s of raw) {
    if (!isObj(s) || !SECTION_KEYS.includes(s.key as SectionKey) || seen.has(s.key as SectionKey)) continue;
    seen.add(s.key as SectionKey);
    out.push({ key: s.key as SectionKey, visible: s.visible !== false });
  }
  // A section added in code later still shows up, at the end.
  for (const key of SECTION_KEYS) if (!seen.has(key)) out.push({ key, visible: true });
  return out;
}

function links(raw: unknown): HomeContent["marketplaces"]["links"] | undefined {
  if (!Array.isArray(raw)) return undefined;
  return raw
    .filter(isObj)
    .map((l) => ({ name: String(l.name ?? "").trim().slice(0, 40), href: safeHref(l.href) ?? "" }))
    .filter((l) => l.name && l.href)
    .slice(0, 12);
}

/** Recursive merge of `raw` over `def`, typed by the default's shape. */
function merge<T>(def: T, raw: unknown, path: string): T {
  if (path === "sections") return (sections(raw) ?? def) as T;
  if (path === "marketplaces.links") return (links(raw) ?? def) as T;
  if (typeof def === "string") {
    if (typeof raw !== "string") return def;
    const s = raw.trim().slice(0, MAX_TEXT);
    if (!s) return def;
    if (path.endsWith("Href")) return (safeHref(s) ?? def) as T;
    return s as T;
  }
  if (Array.isArray(def)) {
    const arr = Array.isArray(raw) ? raw : [];
    return def.map((d, i) => merge(d, arr[i], `${path}[]`)) as T;
  }
  if (isObj(def)) {
    const src = isObj(raw) ? raw : {};
    const out: Record<string, unknown> = {};
    for (const k of Object.keys(def)) out[k] = merge(def[k], src[k], path ? `${path}.${k}` : k);
    return out as T;
  }
  return def;
}

export function resolveHomeContent(raw: unknown): HomeContent {
  return merge(HOME_DEFAULTS, raw, "");
}

/** Keep only what differs from the defaults: that is what gets stored. */
function diff(def: unknown, val: unknown, path: string): unknown {
  if (path === "sections" || path === "marketplaces.links" || typeof def !== "object" || def === null) {
    return JSON.stringify(def) === JSON.stringify(val) ? undefined : val;
  }
  if (Array.isArray(def)) {
    const parts = def.map((d, i) => diff(d, (val as unknown[])[i], `${path}[]`));
    return parts.some((p) => p !== undefined) ? parts.map((p) => p ?? null) : undefined;
  }
  const out: Record<string, unknown> = {};
  for (const k of Object.keys(def)) {
    const d = diff((def as Record<string, unknown>)[k], (val as Record<string, unknown>)[k], path ? `${path}.${k}` : k);
    if (d !== undefined) out[k] = d;
  }
  return Object.keys(out).length ? out : undefined;
}

export function compactHomeContent(content: HomeContent): Record<string, unknown> {
  return (diff(HOME_DEFAULTS, resolveHomeContent(content), "") as Record<string, unknown>) ?? {};
}
