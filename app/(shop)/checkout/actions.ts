"use server";

import { headers } from "next/headers";
import type { Order } from "@prisma/client";
import { prisma } from "@/lib/db";
import { configuredOrigin } from "@/lib/site-url";
import { lineKey, VARIANT_SEP } from "@/lib/cart-key";
import { newOrderNumber, releaseOrder } from "@/lib/orders";
import {
  claimPromoUse,
  evaluatePromo,
  findPromo,
  type PromoResult,
} from "@/lib/promo";
import {
  PAYMENT_OPTIONS,
  SHIPPING,
  type PaymentOption,
  type ShippingKey,
} from "@/lib/shipping";
import { getCurrentCustomer, getMemberStatus } from "@/lib/customer-auth";
import { TIER_LABEL, chooseDiscount } from "@/lib/membership";
import {
  createInvoice,
  PAYMENT_CHANNELS,
  toE164,
  xenditConfigured,
} from "@/lib/xendit";

export type PlaceOrderInput = {
  lines: { id: string; qty: number }[];
  email: string;
  phone: string;
  name: string;
  address: string;
  city: string;
  postalCode: string;
  shipping: ShippingKey;
  payment: PaymentOption;
  promoCode?: string | null;
};

type CartLines = { id: string; qty: number }[];

export type PlaceOrderResult =
  | { ok: true; orderId: string; redirectUrl: string }
  | { ok: false; error: "invalid" | "empty" | "unavailable" | "payment" }
  | { ok: false; error: "promo"; promo: Extract<PromoResult, { ok: false }> }
  | { ok: false; error: "stock"; product: string; available: number };

/** Thrown inside the order transaction so the promo claim and stock reservations roll back. */
class OrderRejected extends Error {
  constructor(readonly result: Exclude<PlaceOrderResult, { ok: true }>) {
    super(result.error);
  }
}

export type PromoPreview =
  | (PromoResult & { subtotal: number })
  | { ok: false; reason: "empty"; subtotal: 0 };

/** Cart/checkout preview: prices the cart from the database and checks the code. */
export async function previewPromo(
  code: string,
  lines: CartLines,
): Promise<PromoPreview> {
  const priced = await priceLines(lines);
  if (!priced) return { ok: false, reason: "empty", subtotal: 0 };
  const result = evaluatePromo(
    await findPromo(String(code ?? "")),
    priced.subtotal,
  );
  return { ...result, subtotal: priced.subtotal };
}

/**
 * Merges duplicate lines and prices them from the database, never from the client.
 * A line id is the product id, or `productId~variantId` for a variant. A product that
 * has active variants can only be bought as one of them; its stock is then tracked per
 * variant (a variant with stock null is untracked).
 */
async function priceLines(lines: CartLines) {
  const qtyByKey = new Map<string, number>();
  for (const l of Array.isArray(lines) ? lines : []) {
    const qty = Math.floor(Number(l?.qty));
    if (typeof l?.id !== "string" || l.id.length > 200 || !(qty > 0)) continue;
    qtyByKey.set(l.id, Math.min((qtyByKey.get(l.id) ?? 0) + qty, 99));
  }
  if (qtyByKey.size === 0) return null;

  const keys = [...qtyByKey.keys()].map((key) => {
    const [productId, variantId] = key.split(VARIANT_SEP, 2);
    return { key, productId, variantId: variantId || null };
  });
  const products = await prisma.product.findMany({
    where: { id: { in: [...new Set(keys.map((k) => k.productId))] }, isPublished: true },
    include: { variants: { where: { isActive: true } } },
  });
  const byId = new Map(products.map((p) => [p.id, p]));

  const items: {
    productId: string;
    variantId: string | null;
    variantName: string | null;
    slug: string;
    name: string;
    size: string;
    image: string;
    price: number;
    qty: number;
  }[] = [];
  /** Stock reservations: key → which row to decrement. */
  const tracked = new Map<string, { kind: "product" | "variant"; id: string }>();
  for (const { key, productId, variantId } of keys) {
    const p = byId.get(productId);
    if (!p) continue;
    const v = variantId ? p.variants.find((x) => x.id === variantId) : undefined;
    // A variant must exist on the product; a product with variants needs one chosen.
    if (variantId ? !v : p.variants.length > 0) continue;
    const qty = qtyByKey.get(key)!;
    items.push({
      productId: p.id,
      variantId: v?.id ?? null,
      variantName: v?.name ?? null,
      slug: p.slug,
      name: p.name,
      size: p.size,
      image: v?.image ?? p.images[0] ?? "",
      price: v?.price ?? p.price,
      qty,
    });
    if (v ? v.stock !== null : p.stock !== null)
      tracked.set(key, v ? { kind: "variant", id: v.id } : { kind: "product", id: p.id });
  }
  return {
    tracked,
    items,
    complete: items.length === qtyByKey.size,
    subtotal: items.reduce((n, i) => n + i.price * i.qty, 0),
  };
}

/** Display name for an order line, with its variant and size. */
function itemLabel(i: { name: string; variantName: string | null; size: string }) {
  const extra = [i.variantName, i.size].filter(Boolean).join(", ");
  return extra ? `${i.name} (${extra})` : i.name;
}

const clean = (v: unknown, max = 200) =>
  typeof v === "string" ? v.trim().slice(0, max) : "";

export async function placeOrder(
  input: PlaceOrderInput,
): Promise<PlaceOrderResult> {
  const email = clean(input.email, 254).toLowerCase();
  const phone = clean(input.phone, 32);
  const name = clean(input.name, 120);
  const address = clean(input.address, 500);
  const city = clean(input.city, 120);
  const postalCode = clean(input.postalCode, 10);
  const shipping = input.shipping in SHIPPING ? input.shipping : null;
  const payment = PAYMENT_OPTIONS.includes(input.payment)
    ? input.payment
    : null;

  if (
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    phone.replace(/\D/g, "").length < 9 ||
    !name ||
    !address ||
    !city ||
    !/^\d{5}$/.test(postalCode) ||
    !shipping ||
    !payment
  ) {
    return { ok: false, error: "invalid" };
  }

  const priced = await priceLines(input.lines);
  if (!priced) return { ok: false, error: "empty" };
  if (!priced.complete) return { ok: false, error: "unavailable" };
  const { items, subtotal, tracked } = priced;
  const baseShippingFee = SHIPPING[shipping].fee;
  // Logged-in members get their tier benefit; guests check out as before.
  const member = await getCurrentCustomer();

  if (payment !== "COD" && !xenditConfigured())
    return { ok: false, error: "payment" };

  // The code is re-checked and its use claimed in the same transaction as the order,
  // so the price the buyer pays always matches a code that was valid at that moment.
  const rawCode = typeof input.promoCode === "string" ? input.promoCode : "";
  type Rejected = Extract<PromoResult, { ok: false }>;
  let order: Order;
  try {
    order = await prisma.$transaction(async (tx) => {
      let promo: Extract<PromoResult, { ok: true }> | null = null;
      if (rawCode.trim()) {
        const result = evaluatePromo(await findPromo(rawCode, tx), subtotal);
        if (!result.ok)
          throw new OrderRejected({ ok: false, error: "promo", promo: result });
        promo = result;
      }

      // Best one wins: the member benefit or the code, never both (lib/membership).
      const perk = member ? (await getMemberStatus(member, tx)).perk : null;
      const choice = chooseDiscount(subtotal, baseShippingFee, perk, promo?.discount ?? null);
      let promoCode: string | null = null;
      if (choice.kind === "promo" && promo) {
        // Only a code that is actually used takes up its quota.
        if (!(await claimPromoUse(promo.code, tx))) {
          const rejected: Rejected = { ok: false, reason: "limit_reached" };
          throw new OrderRejected({ ok: false, error: "promo", promo: rejected });
        }
        promoCode = promo.code;
      }
      const discount = choice.discount;
      const shippingFee = choice.shippingFee;

      // Reserve tracked stock; the conditional decrement can't oversell under concurrency.
      for (const item of items) {
        const target = tracked.get(
          item.variantId ? lineKey(item.productId, item.variantId) : item.productId,
        );
        if (!target) continue;
        const reserve = { where: { id: target.id, stock: { gte: item.qty } }, data: { stock: { decrement: item.qty } } };
        const { count } =
          target.kind === "variant"
            ? await tx.productVariant.updateMany(reserve)
            : await tx.product.updateMany(reserve);
        if (count === 0) {
          const fresh =
            target.kind === "variant"
              ? await tx.productVariant.findUnique({ where: { id: target.id }, select: { stock: true } })
              : await tx.product.findUnique({ where: { id: target.id }, select: { stock: true } });
          throw new OrderRejected({
            ok: false,
            error: "stock",
            product: itemLabel(item),
            available: Math.max(0, fresh?.stock ?? 0),
          });
        }
      }

      return tx.order.create({
        data: {
          number: newOrderNumber(),
          paymentMethod: payment,
          email,
          phone,
          name,
          address,
          city,
          postalCode,
          shippingMethod: shipping,
          subtotal,
          shippingFee,
          promoCode,
          discount,
          total: subtotal - discount + shippingFee,
          customerId: member?.id ?? null,
          memberTier: choice.kind === "member" ? choice.tier : null,
          items: { create: items },
        },
      });
    });
  } catch (err) {
    if (err instanceof OrderRejected) return err.result;
    throw err;
  }

  const origin = await siteOrigin();
  const orderUrl = `${origin}/order/${order.id}`;
  if (payment === "COD")
    return { ok: true, orderId: order.id, redirectUrl: orderUrl };

  try {
    const invoice = await createInvoice({
      externalId: order.number,
      amount: order.total,
      description: `Prettywell order ${order.number}`,
      customer: { name, email, phone: toE164(phone) },
      items: items.map((i) => ({
        name: itemLabel(i),
        quantity: i.qty,
        price: i.price,
        url: `${origin}/products/${i.slug}`,
      })),
      fees: [
        // Free member shipping is simply left off the invoice.
        ...(order.shippingFee > 0 ? [{ type: "Shipping", value: order.shippingFee }] : []),
        ...(order.discount > 0
          ? [{ type: order.promoCode ? `Promo ${order.promoCode}` : `Member ${order.memberTier ? TIER_LABEL[order.memberTier] : ""}`.trim(), value: -order.discount }]
          : []),
      ],
      successRedirectUrl: `${orderUrl}?from=payment`,
      failureRedirectUrl: orderUrl,
      paymentMethods: [...PAYMENT_CHANNELS[payment]],
    });

    await prisma.order.update({
      where: { id: order.id },
      data: {
        xenditInvoiceId: invoice.id,
        invoiceUrl: invoice.invoice_url,
        invoiceExpiresAt: new Date(invoice.expiry_date),
      },
    });
    return { ok: true, orderId: order.id, redirectUrl: invoice.invoice_url };
  } catch (err) {
    console.error("[checkout] Xendit invoice failed", order.number, err);
    await prisma.$transaction(async (tx) => {
      await tx.order.update({
        where: { id: order.id },
        data: { status: "CANCELLED" },
      });
      await releaseOrder(order.id, tx);
    });
    return { ok: false, error: "payment" };
  }
}

async function siteOrigin() {
  const fromEnv = configuredOrigin();
  if (fromEnv) return fromEnv;
  const h = headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3001";
  const proto =
    h.get("x-forwarded-proto") ??
    (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}
