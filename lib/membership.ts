import type { MemberTier } from "@prisma/client";

/**
 * Membership rules and pricing. Client-safe: the checkout preview and the server use the
 * same functions, and the server's result is the one that is charged.
 *
 * Tiers: TEMAN on sign-up, LOYAL after `loyal.minOrders` purchases, INNER_CIRCLE when admin
 * grants it. A purchase is a paid order or a COD order (as on the studio dashboard).
 */

export const RULES_KEY = "membership:rules";

export type MembershipRules = {
  teman: { firstOrderPct: number };
  loyal: { minOrders: number; pct: number; freeShipMin: number | null };
  inner: { pct: number; freeShipMin: number | null };
};

/** From the /membership page. Inner Circle says "up to 25%"; 15% is a starting point admin can change. */
export const RULES_DEFAULTS: MembershipRules = {
  teman: { firstOrderPct: 5 },
  loyal: { minOrders: 3, pct: 10, freeShipMin: 200_000 },
  inner: { pct: 15, freeShipMin: 200_000 },
};

export const TIER_LABEL: Record<MemberTier, string> = {
  TEMAN: "Teman",
  LOYAL: "Loyal",
  INNER_CIRCLE: "Inner Circle",
};

const pct = (v: unknown, fallback: number) => {
  const n = Math.round(Number(v));
  return Number.isFinite(n) && n >= 0 && n <= 50 ? n : fallback;
};
const money = (v: unknown, fallback: number | null) => {
  if (v === null || v === "") return null;
  const n = Math.round(Number(v));
  return Number.isFinite(n) && n >= 0 && n <= 100_000_000 ? n : fallback;
};

export function resolveRules(raw: unknown): MembershipRules {
  const o = (raw && typeof raw === "object" ? raw : {}) as Record<string, Record<string, unknown> | undefined>;
  const d = RULES_DEFAULTS;
  const minOrders = Math.round(Number(o.loyal?.minOrders));
  return {
    teman: { firstOrderPct: pct(o.teman?.firstOrderPct, d.teman.firstOrderPct) },
    loyal: {
      minOrders: Number.isFinite(minOrders) && minOrders >= 1 && minOrders <= 50 ? minOrders : d.loyal.minOrders,
      pct: pct(o.loyal?.pct, d.loyal.pct),
      freeShipMin: o.loyal && "freeShipMin" in o.loyal ? money(o.loyal.freeShipMin, d.loyal.freeShipMin) : d.loyal.freeShipMin,
    },
    inner: {
      pct: pct(o.inner?.pct, d.inner.pct),
      freeShipMin: o.inner && "freeShipMin" in o.inner ? money(o.inner.freeShipMin, d.inner.freeShipMin) : d.inner.freeShipMin,
    },
  };
}

export function tierFor(purchases: number, innerCircle: boolean, rules: MembershipRules): MemberTier {
  if (innerCircle) return "INNER_CIRCLE";
  return purchases >= rules.loyal.minOrders ? "LOYAL" : "TEMAN";
}

/** What this member gets on their next order. */
export type MemberPerk = { tier: MemberTier; pct: number; freeShipMin: number | null };

export function perkFor(tier: MemberTier, purchases: number, rules: MembershipRules): MemberPerk {
  switch (tier) {
    case "INNER_CIRCLE":
      return { tier, pct: rules.inner.pct, freeShipMin: rules.inner.freeShipMin };
    case "LOYAL":
      return { tier, pct: rules.loyal.pct, freeShipMin: rules.loyal.freeShipMin };
    default:
      return { tier, pct: purchases === 0 ? rules.teman.firstOrderPct : 0, freeShipMin: null };
  }
}

export type DiscountChoice =
  | { kind: "none"; discount: 0; shippingFee: number }
  | { kind: "member"; tier: MemberTier; discount: number; shippingFee: number; freeShipping: boolean }
  | { kind: "promo"; discount: number; shippingFee: number };

/**
 * Best one wins: the member benefit (percent off plus free shipping) or the promo code,
 * whichever saves more. A tie goes to the member benefit, so the code's quota isn't used.
 */
export function chooseDiscount(
  subtotal: number,
  shippingFee: number,
  perk: MemberPerk | null,
  promoDiscount: number | null,
): DiscountChoice {
  let member: Extract<DiscountChoice, { kind: "member" }> | null = null;
  if (perk) {
    const discount = Math.min(subtotal, Math.floor((subtotal * perk.pct) / 100));
    const freeShipping = perk.freeShipMin !== null && subtotal >= perk.freeShipMin;
    if (discount > 0 || freeShipping) {
      member = { kind: "member", tier: perk.tier, discount, shippingFee: freeShipping ? 0 : shippingFee, freeShipping };
    }
  }
  const memberSaving = member ? member.discount + (shippingFee - member.shippingFee) : 0;
  const promoSaving = promoDiscount ?? 0;
  if (promoSaving > memberSaving) return { kind: "promo", discount: promoSaving, shippingFee };
  if (member) return member;
  return { kind: "none", discount: 0, shippingFee };
}

/** One line per perk, for the account page and checkout. */
export function perkLines(perk: MemberPerk): string[] {
  const out: string[] = [];
  if (perk.pct > 0) out.push(perk.tier === "TEMAN" ? `Diskon ${perk.pct}% untuk pembelian pertama` : `Diskon ${perk.pct}% untuk semua produk`);
  if (perk.freeShipMin !== null) {
    out.push(perk.freeShipMin > 0 ? `Gratis ongkir untuk belanja min. Rp${perk.freeShipMin.toLocaleString("id-ID")}` : "Gratis ongkir");
  }
  return out;
}
