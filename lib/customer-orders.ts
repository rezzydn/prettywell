import type { Customer, Order } from "@prisma/client";
import { prisma } from "@/lib/db";
import { canFulfill, wib } from "@/lib/admin-orders";
import { memberOrdersWhere } from "@/lib/customer-auth";
import type { AccountOrder } from "@/components/account/account-view";

/** Customer-facing wording (the studio's "Perlu dikemas" means "Diproses" to a shopper). */
function customerStatus(o: Pick<Order, "status" | "paymentMethod" | "fulfillment">) {
  if (canFulfill(o)) {
    if (o.fulfillment === "DELIVERED") return { status: "Selesai", tone: "bg-sage/30 text-ink" };
    if (o.fulfillment === "SHIPPED") return { status: "Dikirim", tone: "bg-brand-tint text-brand" };
    return { status: "Diproses", tone: "bg-bone text-ink-muted" };
  }
  if (o.status === "PENDING") return { status: "Menunggu pembayaran", tone: "bg-peach/30 text-ink" };
  if (o.status === "EXPIRED") return { status: "Kedaluwarsa", tone: "bg-bone text-ink-soft" };
  return { status: "Dibatalkan", tone: "bg-bone text-ink-soft" };
}

export async function listMemberOrders(c: Customer, take: number, skip = 0): Promise<{ orders: AccountOrder[]; total: number }> {
  const where = memberOrdersWhere(c);
  const [rows, total] = await Promise.all([
    prisma.order.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take,
      skip,
      select: {
        id: true, number: true, createdAt: true, status: true, paymentMethod: true, fulfillment: true, total: true,
        items: { select: { name: true, variantName: true, qty: true }, orderBy: { id: "asc" } },
      },
    }),
    prisma.order.count({ where }),
  ]);
  return {
    total,
    orders: rows.map((o) => ({
      id: o.id,
      number: o.number,
      createdAt: wib(o.createdAt),
      total: o.total,
      items: o.items.map((i) => `${i.qty}× ${i.name}${i.variantName ? ` (${i.variantName})` : ""}`),
      ...customerStatus(o),
    })),
  };
}
