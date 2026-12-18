import type { Product } from "@/lib/data";

/** Sold out: the product itself, or every one of its variants. */
export function isSoldOut(p: Product) {
  return p.variants.length > 0 ? p.variants.every((v) => v.stock === 0) : p.stock === 0;
}

/** Lowest price a shopper can pay, and whether variants make it a "from" price. */
export function fromPrice(p: Product) {
  if (p.variants.length === 0) return { price: p.price, from: false };
  const prices = p.variants.map((v) => v.price ?? p.price);
  const min = Math.min(...prices);
  return { price: min, from: prices.some((x) => x !== min) };
}

/** Units on hand across the product (or its variants); null when any of it is untracked. */
export function totalStock(p: Product): number | null {
  if (p.variants.length === 0) return p.stock;
  if (p.variants.some((v) => v.stock === null)) return null;
  return p.variants.reduce((n, v) => n + (v.stock ?? 0), 0);
}
