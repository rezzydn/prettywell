import type { PaymentMethod, Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { assertAdmin } from "@/lib/admin-guard";
import { courierName } from "@/lib/couriers";
import { METHOD_LABEL, TAB_WHERE, isOrderTab, orderStatus, paidWith, searchWhere, shippingLabel } from "@/lib/admin-orders";

export const dynamic = "force-dynamic";

/** Quote a CSV cell; leading = + - @ are prefixed so spreadsheets don't run them as formulas. */
function cell(v: unknown): string {
  let s = v === null || v === undefined ? "" : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

const wibStamp = (d: Date | null) =>
  d ? new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Jakarta", dateStyle: "short", timeStyle: "short" }).format(d) : "";

/** Same filters as /admin/orders (status, method, q), one row per order. */
export async function GET(req: Request) {
  try {
    await assertAdmin();
  } catch {
    return new Response("Unauthorized", { status: 401 });
  }

  const sp = new URL(req.url).searchParams;
  const tab = isOrderTab(sp.get("status")) ? (sp.get("status") as keyof typeof TAB_WHERE) : "all";
  const method = (Object.keys(METHOD_LABEL) as PaymentMethod[]).find((m) => m === sp.get("method"));
  const q = (sp.get("q") ?? "").trim().slice(0, 60);
  const where: Prisma.OrderWhereInput = {
    AND: [TAB_WHERE[tab], searchWhere(q), method ? { paymentMethod: method } : {}],
  };

  const rows = await prisma.order.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take: 10_000,
    include: { items: { orderBy: { id: "asc" } } },
  });

  const header = [
    "nomor", "dibuat_wib", "status", "pembayaran", "dibayar_wib", "nama", "telepon", "email",
    "alamat", "kota", "kode_pos", "pengiriman", "produk", "jumlah_item", "subtotal", "ongkir",
    "promo", "diskon", "total", "kurir", "resi", "dikirim_wib", "sampai_wib",
  ];
  const lines = rows.map((o) =>
    [
      o.number, wibStamp(o.createdAt), orderStatus(o).label, paidWith(o), wibStamp(o.paidAt),
      o.name, o.phone, o.email, o.address, o.city, o.postalCode, shippingLabel(o.shippingMethod),
      o.items.map((i) => `${i.qty}x ${i.name}${i.variantName ? ` (${i.variantName})` : ""}`).join("; "),
      o.items.reduce((n, i) => n + i.qty, 0), o.subtotal, o.shippingFee, o.promoCode ?? "", o.discount, o.total,
      courierName(o.courier), o.trackingNumber ?? "", wibStamp(o.shippedAt), wibStamp(o.deliveredAt),
    ]
      .map(cell)
      .join(","),
  );

  const date = new Date().toISOString().slice(0, 10);
  // BOM so Excel opens UTF-8 correctly.
  return new Response("﻿" + [header.join(","), ...lines].join("\r\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="prettywell-pesanan-${date}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
