/**
 * A small, safe rich-text format for admin-written copy (job descriptions).
 *
 * Stored as JSON, never as HTML: {"v":1,"blocks":[...]}. The editor turns what the admin types
 * into blocks, the server re-validates them with `sanitizeBlocks`, and pages render them as
 * React elements, so no markup from the editor ever reaches a visitor.
 */

export type RtInline = { t: string; b?: true; i?: true; href?: string };
export type RtBlock =
  | { type: "p" | "h2" | "h3"; c: RtInline[] }
  | { type: "ul" | "ol"; items: RtInline[][] };

export const RT_LIMITS = { blocks: 200, items: 50, text: 8000 } as const;

/** http(s), mailto:, WhatsApp, or a site path. Anything else is dropped. */
export function safeRichHref(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const s = raw.trim();
  if (!s || s.length > 500) return null;
  if (/^\/(?!\/)/.test(s)) return s;
  if (/^mailto:[^\s@]+@[^\s@]+$/i.test(s)) return s;
  try {
    const u = new URL(/^[a-z][a-z0-9+.-]*:/i.test(s) ? s : `https://${s}`);
    return u.protocol === "https:" || u.protocol === "http:" ? u.toString() : null;
  } catch {
    return null;
  }
}

function cleanInlines(raw: unknown, budget: { left: number }): RtInline[] {
  if (!Array.isArray(raw)) return [];
  const out: RtInline[] = [];
  for (const r of raw) {
    if (!r || typeof r !== "object") continue;
    const o = r as Record<string, unknown>;
    if (typeof o.t !== "string" || !o.t) continue;
    const t = o.t.replace(/\s+/g, " ").slice(0, Math.max(0, budget.left));
    if (!t) break;
    budget.left -= t.length;
    const node: RtInline = { t };
    if (o.b) node.b = true;
    if (o.i) node.i = true;
    const href = safeRichHref(o.href);
    if (href) node.href = href;
    // Merge with the previous run when the formatting is identical.
    const prev = out[out.length - 1];
    if (prev && !!prev.b === !!node.b && !!prev.i === !!node.i && prev.href === node.href) prev.t += node.t;
    else out.push(node);
  }
  // Trim the ends of the line.
  if (out.length) {
    out[0].t = out[0].t.replace(/^\s+/, "");
    out[out.length - 1].t = out[out.length - 1].t.replace(/\s+$/, "");
  }
  return out.filter((n) => n.t);
}

/** Strict re-validation of untrusted blocks (from the editor or the database). */
export function sanitizeBlocks(raw: unknown): RtBlock[] {
  if (!Array.isArray(raw)) return [];
  const budget = { left: RT_LIMITS.text };
  const out: RtBlock[] = [];
  for (const r of raw.slice(0, RT_LIMITS.blocks)) {
    if (!r || typeof r !== "object") continue;
    const o = r as Record<string, unknown>;
    if (o.type === "p" || o.type === "h2" || o.type === "h3") {
      const c = cleanInlines(o.c, budget);
      if (c.length) out.push({ type: o.type, c });
    } else if (o.type === "ul" || o.type === "ol") {
      const items = (Array.isArray(o.items) ? o.items : [])
        .slice(0, RT_LIMITS.items)
        .map((it) => cleanInlines(it, budget))
        .filter((it) => it.length);
      if (items.length) out.push({ type: o.type, items });
    }
  }
  return out;
}

/**
 * Reads a stored description. Older plain-text descriptions (blank lines between paragraphs,
 * "- " bullets, short "Heading:" lines) are converted so they keep their look.
 */
export function parseRich(stored: string): RtBlock[] {
  const s = stored.trim();
  if (s.startsWith("{")) {
    try {
      const doc = JSON.parse(s) as { v?: number; blocks?: unknown };
      if (doc.v === 1) return sanitizeBlocks(doc.blocks);
    } catch {
      /* fall through to plain text */
    }
  }
  const blocks: RtBlock[] = [];
  for (const chunk of s.replace(/\r\n/g, "\n").split(/\n\s*\n/)) {
    let para: string[] = [];
    let list: string[] = [];
    const flushPara = () => {
      if (para.length) blocks.push({ type: "p", c: [{ t: para.join(" ") }] });
      para = [];
    };
    const flushList = () => {
      if (list.length) blocks.push({ type: "ul", items: list.map((t) => [{ t }]) });
      list = [];
    };
    for (const line of chunk.split("\n").map((l) => l.trim()).filter(Boolean)) {
      const bullet = line.match(/^[-•*]\s+(.*)$/);
      if (bullet) {
        flushPara();
        list.push(bullet[1]);
      } else if (line.endsWith(":") && line.length <= 60 && !para.length) {
        flushList();
        blocks.push({ type: "h3", c: [{ t: line.slice(0, -1) }] });
      } else {
        flushList();
        para.push(line);
      }
    }
    flushPara();
    flushList();
  }
  return sanitizeBlocks(blocks);
}

export const serializeRich = (blocks: RtBlock[]) => JSON.stringify({ v: 1, blocks });

/** Plain text, for length checks and meta descriptions. */
export function richToPlain(blocks: RtBlock[]) {
  const line = (c: RtInline[]) => c.map((n) => n.t).join("");
  return blocks
    .map((b) => ("c" in b ? line(b.c) : b.items.map((it) => `- ${line(it)}`).join("\n")))
    .join("\n\n");
}
