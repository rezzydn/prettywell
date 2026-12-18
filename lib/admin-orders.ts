import type { Order, PaymentMethod, Prisma } from "@prisma/client";
import { SHIPPING, type ShippingKey } from "@/lib/shipping";

/** Tabs on /admin/orders. "ship" matches the sidebar's "diproses" badge. */
export const ORDER_TABS = [
  { key: "all", label: "Semua" },
  { key: "ship", label: "Perlu dikirim" },
  { key: "shipped", label: "Dikirim" },
  { key: "delivered", label: "Selesai" },
  { key: "unpaid", label: "Menunggu bayar" },
  { key: "expired", label: "Kedaluwarsa" },
  { key: "cancelled", label: "Dibatalkan" },
] as const;
export type OrderTab = (typeof ORDER_TABS)[number]["key"];

export const isOrderTab = (v: unknown): v is OrderTab => ORDER_TABS.some((t) => t.key === v);

/** Orders that may be packed and shipped: paid online, or COD (paid to the courier on delivery). */
export const FULFILLABLE: Prisma.OrderWhereInput = {
  OR: [{ status: "PAID" }, { status: "PENDING", paymentMethod: "COD" }],
};

export const canFulfill = (o: Pick<Order, "status" | "paymentMethod">) =>
  o.status === "PAID" || (o.status === "PENDING" && o.paymentMethod === "COD");

export const TAB_WHERE: Record<OrderTab, Prisma.OrderWhereInput> = {
  all: {},
  ship: { AND: [FULFILLABLE, { fulfillment: { in: ["UNFULFILLED", "PACKED"] } }] },
  shipped: { AND: [FULFILLABLE, { fulfillment: "SHIPPED" }] },
  delivered: { AND: [FULFILLABLE, { fulfillment: "DELIVERED" }] },
  unpaid: { status: "PENDING", NOT: { paymentMethod: "COD" } },
  expired: { status: "EXPIRED" },
  cancelled: { status: "CANCELLED" },
};

export const METHOD_LABEL: Record<PaymentMethod, string> = {
  VA: "Virtual account",
  EWALLET: "E-wallet",
  QRIS: "QRIS",
  COD: "COD",
};

type Tone = "neutral" | "warn" | "pos" | "neg" | "info";

export function orderStatus(o: Pick<Order, "status" | "paymentMethod" | "fulfillment">): { label: string; tone: Tone } {
  if (canFulfill(o)) {
    if (o.fulfillment === "DELIVERED") return { label: "Selesai", tone: "pos" };
    if (o.fulfillment === "SHIPPED") return { label: "Dikirim", tone: "info" };
    if (o.fulfillment === "PACKED") return { label: "Dikemas", tone: "warn" };
    return { label: "Perlu dikemas", tone: "warn" };
  }
  switch (o.status) {
    case "PAID": // unreachable: paid orders are fulfillable
    case "PENDING":
      return { label: "Menunggu bayar", tone: "info" };
    case "EXPIRED":
      return { label: "Kedaluwarsa", tone: "neutral" };
    case "CANCELLED":
      return { label: "Dibatalkan", tone: "neg" };
  }
}

/** What was actually used to pay, e.g. "QRIS" or "BCA (virtual account)", else the method picked at checkout. */
export function paidWith(o: Pick<Order, "paymentMethod" | "paidMethod" | "paidChannel" | "status">) {
  if (o.paymentMethod === "COD") return o.status === "PAID" ? "COD · lunas" : "COD · belum dibayar";
  if (o.paidChannel && o.paidChannel !== o.paidMethod && o.paidMethod !== "QR_CODE") {
    return `${o.paidChannel.replaceAll("_", " ")} · ${METHOD_LABEL[o.paymentMethod]}`;
  }
  return METHOD_LABEL[o.paymentMethod];
}

export const shippingLabel = (key: string) => SHIPPING[key as ShippingKey]?.label.id ?? key;

/** Free-text search over number, name, email and phone. */
export function searchWhere(q: string): Prisma.OrderWhereInput {
  if (!q) return {};
  const digits = q.replace(/\D/g, "");
  return {
    OR: [
      { number: { contains: q, mode: "insensitive" } },
      { name: { contains: q, mode: "insensitive" } },
      { email: { contains: q, mode: "insensitive" } },
      ...(digits.length >= 4 ? [{ phone: { contains: digits.replace(/^62/, "").replace(/^0/, "") } }] : []),
    ],
  };
}

export const wib = (d: Date, withTime = true) =>
  new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Jakarta",
    dateStyle: "medium",
    ...(withTime ? { timeStyle: "short" as const } : {}),
  }).format(d);

/** Indonesian phone as typed at checkout → wa.me digits (62…), or null. */
export function waDigits(phone: string) {
  let d = phone.replace(/\D/g, "");
  if (d.startsWith("0")) d = "62" + d.slice(1);
  else if (d.startsWith("8")) d = "62" + d;
  return /^62\d{8,13}$/.test(d) ? d : null;
}
