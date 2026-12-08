import type { Prisma, PromoCode } from "@prisma/client";
import { prisma } from "@/lib/db";

export type PromoRejection =
  | "not_found"
  | "inactive"
  | "not_started"
  | "expired"
  | "min_subtotal"
  | "limit_reached";

export type PromoResult =
  | { ok: true; code: string; discount: number }
  | { ok: false; reason: PromoRejection; minSubtotal?: number };

export function normalizeCode(code: string) {
  return code.trim().toUpperCase().replace(/\s+/g, "");
}

export function findPromo(code: string, db: Prisma.TransactionClient = prisma) {
  const normalized = normalizeCode(code);
  if (!normalized || normalized.length > 40) return Promise.resolve(null);
  return db.promoCode.findUnique({ where: { code: normalized } });
}

/** Pure check + rupiah discount for a subtotal (items only, before shipping). */
export function evaluatePromo(promo: PromoCode | null, subtotal: number, now = new Date()): PromoResult {
  if (!promo) return { ok: false, reason: "not_found" };
  if (!promo.isActive) return { ok: false, reason: "inactive" };
  if (promo.startsAt && promo.startsAt > now) return { ok: false, reason: "not_started" };
  if (promo.endsAt && promo.endsAt <= now) return { ok: false, reason: "expired" };
  if (promo.usageLimit !== null && promo.usedCount >= promo.usageLimit) {
    return { ok: false, reason: "limit_reached" };
  }
  if (subtotal < promo.minSubtotal) {
    return { ok: false, reason: "min_subtotal", minSubtotal: promo.minSubtotal };
  }

  let discount =
    promo.type === "PERCENT" ? Math.floor((subtotal * promo.value) / 100) : promo.value;
  if (promo.maxDiscount !== null) discount = Math.min(discount, promo.maxDiscount);
  // Never more than the items themselves; shipping is always paid.
  discount = Math.max(0, Math.min(discount, subtotal));
  return { ok: true, code: promo.code, discount };
}

/**
 * Claims one use inside the order transaction. The conditional update makes the usage
 * limit hold under concurrent checkouts; returns false if the last use was just taken.
 */
export async function claimPromoUse(code: string, tx: Prisma.TransactionClient) {
  const promo = await tx.promoCode.findUniqueOrThrow({ where: { code } });
  if (promo.usageLimit === null) {
    await tx.promoCode.update({ where: { code }, data: { usedCount: { increment: 1 } } });
    return true;
  }
  const { count } = await tx.promoCode.updateMany({
    where: { code, usedCount: { lt: promo.usageLimit } },
    data: { usedCount: { increment: 1 } },
  });
  return count === 1;
}

/** Gives a use back when an order that claimed it expires or is cancelled. */
export async function releasePromoUse(code: string | null, db: Prisma.TransactionClient = prisma) {
  if (!code) return;
  await db.promoCode.updateMany({
    where: { code, usedCount: { gt: 0 } },
    data: { usedCount: { decrement: 1 } },
  });
}
