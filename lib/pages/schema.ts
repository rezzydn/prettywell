/**
 * Admin-editable content for the menu pages (admin → Halaman).
 *
 * Each page declares a schema (what the editor shows) and a defaults document (the copy
 * that ships in code). The database stores only the fields an editor changed, so anything
 * left alone keeps following the code. `resolvePage` merges a stored value over the
 * defaults and drops anything malformed, so a bad row can never take a page down.
 *
 * No server imports: the admin editor (client) uses the same helpers.
 */
import { safeHref, type L } from "@/lib/home-content";

export type { L };

type Base = { key: string; label: string; hint?: string };

/** Indonesian + English. */
export type TextField = Base & { type: "text"; multiline?: boolean };
/** One value, same in both languages (a name, an email, a code). */
export type PlainField = Base & { type: "plain"; multiline?: boolean; placeholder?: string };
/** Internal path (/products) or http(s) URL. `optional` lets it be left empty. */
export type LinkField = Base & { type: "link"; optional?: boolean };
/** Asset key in the bucket (see lib/assets.ts) or an https URL. */
export type ImageField = Base & { type: "image"; aspect?: string };

export type ItemField = TextField | PlainField | LinkField | ImageField;

export type ListField = Base & {
  type: "list";
  /** Singular, for "Tambah {item}". */
  item: string;
  fields: ItemField[];
  min: number;
  max: number;
};

export type Field = ItemField | ListField;

export type Section = { id: string; title: string; hint?: string; fields: Field[] };

export type PageSchema = {
  /** URL segment in admin and the SiteContent key suffix. */
  slug: string;
  /** Public path. */
  path: string;
  name: string;
  description: string;
  sections: Section[];
  /** The public page shows Indonesian only, so the editor hides the English inputs. */
  idOnly?: boolean;
};

export type Doc = Record<string, Record<string, unknown>>;

// ----- Validation ------------------------------------------------------------------------

const MAX_TEXT = 1200;
const MAX_PLAIN = 400;

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

/** Bucket key like "pages/abc.webp" or an https URL. */
export function safeImage(v: unknown): string | null {
  const s = str(v, 500);
  if (!s) return null;
  if (/^[\w-]+(\/[\w.-]+)+\.(jpe?g|png|webp|avif|gif)$/i.test(s)) return s;
  try {
    return new URL(s).protocol === "https:" ? s : null;
  } catch {
    return null;
  }
}

/**
 * One field. `def` is the code default; inside a list item it is the empty value, so a
 * cleared field stays empty rather than snapping back.
 */
function resolveField(f: ItemField, raw: unknown, def: unknown, inList: boolean): unknown {
  switch (f.type) {
    case "text": {
      const d = (def as L) ?? { id: "", en: "" };
      const src = isObj(raw) ? raw : {};
      const id = str(src.id, MAX_TEXT) || (inList ? "" : d.id);
      // English left empty falls back to the default, or in a new list row to the Indonesian.
      const en = str(src.en, MAX_TEXT) || (inList ? id : d.en);
      return { id, en };
    }
    case "plain":
      return str(raw, MAX_PLAIN) || (inList ? "" : (def as string) ?? "");
    case "link": {
      const s = str(raw, 600);
      if (!s) return f.optional ? "" : (def as string) ?? "";
      return safeHref(s) ?? (def as string) ?? "";
    }
    case "image":
      return safeImage(raw) ?? (def as string) ?? "";
  }
}

export function emptyItem(fields: ItemField[]): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const f of fields) out[f.key] = f.type === "text" ? { id: "", en: "" } : "";
  return out;
}

function hasContent(item: Record<string, unknown>, fields: ItemField[]) {
  return fields.some((f) => {
    const v = item[f.key];
    if (f.type === "image") return false; // a photo alone is not a row
    return f.type === "text" ? Boolean((v as L).id) : Boolean(v);
  });
}

function resolveList(f: ListField, raw: unknown, def: unknown[]): unknown[] {
  if (!Array.isArray(raw)) return def;
  const empty = emptyItem(f.fields);
  const items = raw
    .filter(isObj)
    .map((r) => {
      const out: Record<string, unknown> = {};
      for (const sub of f.fields) out[sub.key] = resolveField(sub, r[sub.key], empty[sub.key], true);
      return out;
    })
    .filter((it) => hasContent(it, f.fields))
    .slice(0, f.max);
  return items.length >= f.min ? items : def;
}

export function resolvePage<T extends Doc>(schema: PageSchema, defaults: T, raw: unknown): T {
  const src = isObj(raw) ? raw : {};
  const out: Doc = {};
  for (const s of schema.sections) {
    const sec = isObj(src[s.id]) ? (src[s.id] as Record<string, unknown>) : {};
    const def = defaults[s.id] ?? {};
    const o: Record<string, unknown> = {};
    for (const f of s.fields) {
      o[f.key] =
        f.type === "list"
          ? resolveList(f, sec[f.key], (def[f.key] as unknown[]) ?? [])
          : resolveField(f, sec[f.key], def[f.key], false);
    }
    out[s.id] = o;
  }
  return out as T;
}

/** Keep only fields that differ from the defaults: that is what gets stored. */
export function compactPage(schema: PageSchema, defaults: Doc, doc: Doc): Doc {
  const out: Doc = {};
  for (const s of schema.sections) {
    const o: Record<string, unknown> = {};
    for (const f of s.fields) {
      const v = doc[s.id]?.[f.key];
      if (JSON.stringify(v) !== JSON.stringify(defaults[s.id]?.[f.key])) o[f.key] = v;
    }
    if (Object.keys(o).length) out[s.id] = o;
  }
  return out;
}

// ----- Shared field sets -----------------------------------------------------------------

export const headerFields = (hint?: string): Field[] => [
  { type: "text", key: "eyebrow", label: "Label kecil" },
  { type: "text", key: "titleTop", label: "Judul baris 1" },
  { type: "text", key: "titleBottom", label: "Judul baris 2", hint: "Tampil miring, warna brand" },
  { type: "text", key: "subtitle", label: "Paragraf", multiline: true, hint },
];

export const l = (id: string, en: string): L => ({ id, en });

/** Pick the visitor's language; an empty English value falls back to Indonesian. */
export const pick = (v: L, locale: "id" | "en") => (locale === "en" ? v.en || v.id : v.id);
