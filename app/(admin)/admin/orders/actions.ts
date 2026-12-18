"use server";

import { revalidatePath } from "next/cache";
import type { Fulfillment, Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { assertAdmin } from "@/lib/admin-guard";
import { canFulfill } from "@/lib/admin-orders";
import { isCourier, normalizeResi } from "@/lib/couriers";

export type FulfillState = { ok: boolean; message: string; at?: number } | null;

const STEPS: Fulfillment[] = ["UNFULFILLED", "PACKED", "SHIPPED", "DELIVERED"];
const isStep = (v: unknown): v is Fulfillment => typeof v === "string" && (STEPS as string[]).includes(v);

const FORWARD: Record<Fulfillment, string> = {
  UNFULFILLED: "",
  PACKED: "Ditandai sudah dikemas.",
  SHIPPED: "Ditandai dikirim. Kabari pembeli lewat WhatsApp.",
  DELIVERED: "Ditandai sudah sampai.",
};
const BACK: Record<Fulfillment, string> = {
  UNFULFILLED: "Dikembalikan ke belum dikemas.",
  PACKED: "Dikembalikan ke dikemas.",
  SHIPPED: "Dikembalikan ke dikirim.",
  DELIVERED: "",
};

/**
 * Moves an order to a fulfillment step (forward or back). Shipping needs a courier and resi;
 * the resi can also be corrected later by posting SHIPPED again. Bound: setFulfillment.bind(null, number).
 */
export async function setFulfillment(number: string, _prev: FulfillState, form: FormData): Promise<FulfillState> {
  await assertAdmin();
  const to = form.get("to");
  if (!isStep(to)) return { ok: false, message: "Langkah tidak dikenal." };

  const order = await prisma.order.findUnique({
    where: { number },
    select: {
      id: true, status: true, paymentMethod: true, paidMethod: true, fulfillment: true,
      packedAt: true, shippedAt: true, deliveredAt: true, courier: true, trackingNumber: true,
    },
  });
  if (!order) return { ok: false, message: "Pesanan tidak ditemukan." };

  const codPaid = order.paymentMethod === "COD" && order.status === "PAID" && order.paidMethod === "COD";
  if (!canFulfill(order) && !codPaid) {
    return { ok: false, message: "Pesanan ini belum dibayar atau sudah tidak aktif, jadi belum bisa dikirim." };
  }

  const level = STEPS.indexOf(to);
  const now = new Date();
  const data: Prisma.OrderUpdateManyMutationInput = {
    fulfillment: to,
    // Keep the first time a step was reached; clear steps that are being undone.
    packedAt: level >= 1 ? (order.packedAt ?? now) : null,
    shippedAt: level >= 2 ? (order.shippedAt ?? now) : null,
    deliveredAt: level >= 3 ? (order.deliveredAt ?? now) : null,
  };

  if (level >= 2) {
    const courier = form.has("courier") ? String(form.get("courier")) : order.courier;
    const resi = form.has("resi") ? normalizeResi(String(form.get("resi"))) : order.trackingNumber;
    if (!isCourier(courier)) return { ok: false, message: "Pilih kurirnya dulu." };
    if (!resi) return { ok: false, message: "Nomor resi belum valid: 6 sampai 40 huruf atau angka." };
    data.courier = courier;
    data.trackingNumber = resi;
  } else if (level === 0) {
    // Fully undone: forget the resi so a later shipment doesn't start from a stale one.
    data.courier = null;
    data.trackingNumber = null;
  }

  // COD is paid to the courier: delivery is when the money is in.
  if (order.paymentMethod === "COD") {
    if (level === 3 && order.status === "PENDING") {
      Object.assign(data, { status: "PAID", paidAt: now, paidMethod: "COD", paidChannel: null });
    } else if (level < 3 && codPaid) {
      Object.assign(data, { status: "PENDING", paidAt: null, paidMethod: null });
    }
  }

  // Guard against a concurrent change to payment (e.g. an expiry webhook) between read and write.
  const { count } = await prisma.order.updateMany({ where: { id: order.id, status: order.status }, data });
  if (!count) return { ok: false, message: "Pesanan baru saja berubah. Muat ulang halaman lalu coba lagi." };

  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${number}`);
  revalidatePath("/admin", "layout");
  revalidatePath(`/order/${order.id}`);
  const from = STEPS.indexOf(order.fulfillment);
  const message = from === level ? (level >= 2 ? "Resi diperbarui." : "Tidak ada perubahan.") : level > from ? FORWARD[to] : BACK[to];
  return { ok: true, message, at: Date.now() };
}
