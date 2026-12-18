import { randomBytes } from "node:crypto";
import type { Order, OrderStatus, Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { getInvoice, type XenditInvoice } from "@/lib/xendit";
import { releasePromoUse } from "@/lib/promo";
import type { Prisma as P } from "@prisma/client";

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

/** Human-friendly order number, e.g. PW-261208-K7Q3M. */
export function newOrderNumber(now = new Date()) {
  const ymd = now.toISOString().slice(2, 10).replaceAll("-", "");
  const rand = Array.from(randomBytes(5), (b) => ALPHABET[b % ALPHABET.length]).join("");
  return `PW-${ymd}-${rand}`;
}

export function invoiceStatusToOrder(status: XenditInvoice["status"]): OrderStatus {
  if (status === "PAID" || status === "SETTLED") return "PAID";
  if (status === "EXPIRED") return "EXPIRED";
  return "PENDING";
}

/**
 * Applies an invoice's state to its order. Only moves forward from PENDING, so replayed or
 * out-of-order webhooks can't un-pay an order.
 */
export async function applyInvoice(invoice: XenditInvoice) {
  const status = invoiceStatusToOrder(invoice.status);
  if (status === "PENDING") return null;

  const data: Prisma.OrderUpdateManyMutationInput =
    status === "PAID"
      ? {
          status,
          paidAt: invoice.paid_at ? new Date(invoice.paid_at) : new Date(),
          paidMethod: invoice.payment_method ?? null,
          paidChannel: invoice.payment_channel ?? null,
        }
      : { status };

  return prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({
      where: { xenditInvoiceId: invoice.id },
      select: { id: true, promoCode: true },
    });
    if (!order) return 0;
    const { count } = await tx.order.updateMany({
      where: { id: order.id, status: "PENDING" },
      data,
    });
    // An unpaid, expired order gives its stock and promo use back.
    if (count && status === "EXPIRED") await releaseOrder(order.id, tx);
    return count;
  });
}

/** For the order page: if still pending, ask Xendit directly (covers local dev without webhooks). */
export async function refreshOrder(order: Order) {
  if (order.status !== "PENDING" || !order.xenditInvoiceId) return order;
  try {
    const invoice = await getInvoice(order.xenditInvoiceId);
    if (await applyInvoice(invoice)) {
      return prisma.order.findUniqueOrThrow({ where: { id: order.id } });
    }
  } catch (err) {
    console.error("[orders] could not refresh invoice", order.number, err);
  }
  return order;
}

/**
 * Returns what an unpaid order reserved: stock for tracked products and its promo use.
 * Call inside the transaction that moves the order to EXPIRED or CANCELLED.
 */
export async function releaseOrder(orderId: string, tx: P.TransactionClient) {
  const order = await tx.order.findUniqueOrThrow({
    where: { id: orderId },
    select: {
      promoCode: true,
      items: { select: { productId: true, variantId: true, variantName: true, qty: true } },
    },
  });
  for (const item of order.items) {
    // Untracked rows (stock null) stay untracked.
    if (item.variantId) {
      await tx.productVariant.updateMany({
        where: { id: item.variantId, stock: { not: null } },
        data: { stock: { increment: item.qty } },
      });
      continue;
    }
    // A variant line whose variant was deleted has nothing to give back to.
    if (!item.productId || item.variantName) continue;
    await tx.product.updateMany({
      where: { id: item.productId, stock: { not: null } },
      data: { stock: { increment: item.qty } },
    });
  }
  await releasePromoUse(order.promoCode, tx);
}
