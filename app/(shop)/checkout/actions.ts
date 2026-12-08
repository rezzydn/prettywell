"use server";

import { headers } from "next/headers";
import type { Order } from "@prisma/client";
import { prisma } from "@/lib/db";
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

/** Merges duplicate lines and prices them from the database, never from the client. */
async function priceLines(lines: CartLines) {
  const qtyById = new Map<string, number>();
  for (const l of Array.isArray(lines) ? lines : []) {
    const qty = Math.floor(Number(l?.qty));
    if (typeof l?.id !== "string" || !(qty > 0)) continue;
    qtyById.set(l.id, Math.min((qtyById.get(l.id) ?? 0) + qty, 99));
  }
  if (qtyById.size === 0) return null;

  const products = await prisma.product.findMany({
    where: { id: { in: [...qtyById.keys()] }, isPublished: true },
  });
  const items = products.map((p) => ({
    productId: p.id,
    slug: p.slug,
    name: p.name,
    size: p.size,
    image: p.images[0] ?? "",
    price: p.price,
    qty: qtyById.get(p.id)!,
  }));
  const tracked = new Map(
    products.filter((p) => p.stock !== null).map((p) => [p.id, p.stock!]),
  );
  return {
    tracked,
    items,
    complete: products.length === qtyById.size,
    subtotal: items.reduce((n, i) => n + i.price * i.qty, 0),
  };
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
  const shippingFee = SHIPPING[shipping].fee;

  if (payment !== "COD" && !xenditConfigured())
    return { ok: false, error: "payment" };

  // The code is re-checked and its use claimed in the same transaction as the order,
  // so the price the buyer pays always matches a code that was valid at that moment.
  const rawCode = typeof input.promoCode === "string" ? input.promoCode : "";
  type Rejected = Extract<PromoResult, { ok: false }>;
  let order: Order;
  try {
    order = await prisma.$transaction(async (tx) => {
      let discount = 0;
      let promoCode: string | null = null;
      if (rawCode.trim()) {
        const result = evaluatePromo(await findPromo(rawCode, tx), subtotal);
        if (!result.ok)
          throw new OrderRejected({ ok: false, error: "promo", promo: result });
        if (!(await claimPromoUse(result.code, tx))) {
          const promo: Rejected = { ok: false, reason: "limit_reached" };
          throw new OrderRejected({ ok: false, error: "promo", promo });
        }
        discount = result.discount;
        promoCode = result.code;
      }

      // Reserve tracked stock; the conditional decrement can't oversell under concurrency.
      for (const item of items) {
        if (!tracked.has(item.productId)) continue;
        const { count } = await tx.product.updateMany({
          where: { id: item.productId, stock: { gte: item.qty } },
          data: { stock: { decrement: item.qty } },
        });
        if (count === 0) {
          const fresh = await tx.product.findUnique({
            where: { id: item.productId },
            select: { stock: true },
          });
          throw new OrderRejected({
            ok: false,
            error: "stock",
            product: item.name,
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
        name: `${i.name}${i.size ? ` (${i.size})` : ""}`,
        quantity: i.qty,
        price: i.price,
        url: `${origin}/products/${i.slug}`,
      })),
      fees: [
        { type: "Shipping", value: shippingFee },
        ...(order.discount > 0
          ? [{ type: `Promo ${order.promoCode}`, value: -order.discount }]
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
  const fromEnv = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, "");
  if (fromEnv) return fromEnv;
  const h = headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3001";
  const proto =
    h.get("x-forwarded-proto") ??
    (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}
