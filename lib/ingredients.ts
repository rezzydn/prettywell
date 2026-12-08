/** Base, solvent and preservative ingredients that are not worth highlighting. */
const BASE = new Set(
  [
    "aqua",
    "water",
    "glycerin",
    "phenoxyethanol",
    "allantoin",
    "tocopherol",
    "ethylhexylglycerin",
    "butylene glycol",
    "propanediol",
    "xanthan gum",
    "carbomer",
  ].map((s) => s.toLowerCase()),
);

/** Collapse INCI variants into the name people recognise. */
function commonName(raw: string) {
  const paren = raw.match(/\(([^)]+)\)/);
  if (paren) return paren[1].trim(); // "Polyhydroxy Acid (PHA)" -> "PHA"
  if (/hyaluron/i.test(raw)) return "Hyaluronic Acid";
  return raw.replace(/\s+(Leaf\s+)?Extract$/i, "").trim();
}

/**
 * Picks the first few highlight-worthy actives from an INCI list, keeping label order
 * (which reflects concentration). Returns [] for non-INCI text such as bundle notes.
 */
export function keyIngredients(inci: string, max = 3): string[] {
  const parts = inci
    .replace(/\.$/, "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  if (parts.length < 2) return [];

  const out: string[] = [];
  for (const part of parts) {
    if (BASE.has(part.toLowerCase())) continue;
    const name = commonName(part);
    if (!out.includes(name)) out.push(name);
    if (out.length === max) break;
  }
  return out;
}
