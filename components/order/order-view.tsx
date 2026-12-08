"use client";

import Link from "next/link";
import { Check, Clock, X } from "lucide-react";
import { useLocale } from "@/lib/locale-provider";
import { SHIPPING, type ShippingKey } from "@/lib/shipping";
import { cn, formatIDR } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export type OrderViewData = {
  number: string;
  status: "PENDING" | "PAID" | "EXPIRED" | "CANCELLED";
  paymentMethod: "VA" | "EWALLET" | "QRIS" | "COD";
  name: string;
  email: string;
  address: string;
  shippingMethod: string;
  subtotal: number;
  shippingFee: number;
  total: number;
  invoiceUrl: string | null;
  invoiceExpiresAt: string | null;
  paidAt: string | null;
  paidChannel: string | null;
  createdAt: string;
  items: { name: string; size: string; qty: number; price: number; image: string }[];
};

const copy = {
  id: {
    PAID: { title: "Pembayaran diterima.", body: "Terima kasih! Pesananmu kami proses dalam 1×24 jam kerja." },
    PENDING: { title: "Menunggu pembayaran.", body: "Selesaikan pembayaran sebelum batas waktu, lalu pesananmu langsung kami proses." },
    PENDING_COD: { title: "Pesananmu sudah masuk.", body: "Bayar tunai saat paket sampai. Kami akan konfirmasi via WhatsApp sebelum mengirim." },
    EXPIRED: { title: "Waktu pembayaran habis.", body: "Tagihan ini sudah kedaluwarsa dan tidak ada dana yang ditarik. Silakan buat pesanan baru." },
    CANCELLED: { title: "Pesanan dibatalkan.", body: "Kami tidak bisa membuat tagihan untuk pesanan ini. Tidak ada dana yang ditarik, silakan coba lagi." },
    pay: "Bayar sekarang",
    payBy: (d: string) => `Bayar sebelum ${d}`,
    paidVia: (c: string) => `Dibayar via ${c}`,
    order: "Pesanan",
    shipTo: "Dikirim ke",
    items: "Isi pesanan",
    subtotal: "Subtotal",
    shipping: "Ongkir",
    total: "Total",
    refresh: "Sudah bayar? Muat ulang",
    shop: "Belanja lagi",
    retry: "Kembali ke keranjang",
  },
  en: {
    PAID: { title: "Payment received.", body: "Thank you! We process orders within 1×24 working hours." },
    PENDING: { title: "Waiting for payment.", body: "Complete the payment before it expires and we'll start on your order right away." },
    PENDING_COD: { title: "Your order is in.", body: "Pay in cash when it arrives. We'll confirm on WhatsApp before shipping." },
    EXPIRED: { title: "Payment window closed.", body: "This invoice expired and nothing was charged. Please place a new order." },
    CANCELLED: { title: "Order cancelled.", body: "We couldn't create a payment for this order. Nothing was charged; please try again." },
    pay: "Pay now",
    payBy: (d: string) => `Pay before ${d}`,
    paidVia: (c: string) => `Paid via ${c}`,
    order: "Order",
    shipTo: "Shipping to",
    items: "Items",
    subtotal: "Subtotal",
    shipping: "Shipping",
    total: "Total",
    refresh: "Already paid? Refresh",
    shop: "Keep shopping",
    retry: "Back to cart",
  },
} as const;

export function OrderView({ order }: { order: OrderViewData }) {
  const { locale } = useLocale();
  const c = copy[locale];
  const key = order.status === "PENDING" && order.paymentMethod === "COD" ? "PENDING_COD" : order.status;
  const state = c[key];
  const fmt = (iso: string) =>
    new Intl.DateTimeFormat(locale === "id" ? "id-ID" : "en-GB", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(iso));

  const good = order.status === "PAID" || key === "PENDING_COD";
  const bad = order.status === "EXPIRED" || order.status === "CANCELLED";
  const Icon = good ? Check : bad ? X : Clock;
  const ship = SHIPPING[order.shippingMethod as ShippingKey];

  return (
    <section className="container-bleed py-16 md:py-24">
      <div className="grid grid-cols-12 gap-x-6 gap-y-12">
        <div className="col-span-12 lg:col-span-7" aria-live="polite">
          <div
            className={cn(
              "inline-flex h-12 w-12 items-center justify-center",
              good ? "bg-brand text-paper" : bad ? "bg-ink text-paper" : "border border-ink text-ink",
            )}
          >
            <Icon className="h-5 w-5" aria-hidden />
          </div>
          <p className="mt-6 eyebrow text-ink-soft">
            {c.order} {order.number}
          </p>
          <h1 className="mt-2 font-display text-4xl md:text-5xl tracking-tight">{state.title}</h1>
          <p className="mt-4 max-w-xl text-ink-muted leading-relaxed pretty">{state.body}</p>

          {order.paidAt && order.paidChannel && (
            <p className="mt-3 text-sm text-ink-soft">
              {c.paidVia(order.paidChannel)} · {fmt(order.paidAt)}
            </p>
          )}
          {order.invoiceUrl && order.invoiceExpiresAt && (
            <p className="mt-3 text-sm text-ink-soft">{c.payBy(fmt(order.invoiceExpiresAt))}</p>
          )}

          <div className="mt-8 flex flex-wrap gap-4">
            {order.invoiceUrl ? (
              <>
                <Button asChild size="lg">
                  <a href={order.invoiceUrl}>{c.pay}</a>
                </Button>
                <Button variant="ghost" size="lg" onClick={() => window.location.reload()}>
                  {c.refresh}
                </Button>
              </>
            ) : bad ? (
              <Button asChild size="lg">
                <Link href="/cart">{c.retry}</Link>
              </Button>
            ) : (
              <Button asChild size="lg">
                <Link href="/products">{c.shop}</Link>
              </Button>
            )}
          </div>

          <div className="mt-12 border-t border-line pt-6 text-sm">
            <div className="eyebrow text-ink-soft">{c.shipTo}</div>
            <p className="mt-2 leading-relaxed">
              {order.name} · {order.email}
              <br />
              {order.address}
              {ship && (
                <>
                  <br />
                  <span className="text-ink-soft">{ship.label[locale]}</span>
                </>
              )}
            </p>
          </div>
        </div>

        <aside className="col-span-12 lg:col-span-5">
          <div className="border border-line bg-bone/30 p-6 lg:p-8">
            <div className="eyebrow text-ink-soft mb-4">{c.items}</div>
            <ul className="space-y-4">
              {order.items.map((i, n) => (
                <li key={n} className="flex gap-3">
                  <div className="relative h-14 w-14 shrink-0 bg-paper">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={i.image} alt="" className="h-full w-full object-cover" />
                    <span className="absolute -top-1.5 -right-1.5 inline-flex h-5 min-w-[20px] items-center justify-center bg-ink px-1 text-[10px] tabular-nums text-paper">
                      {i.qty}
                    </span>
                  </div>
                  <div className="min-w-0 flex-1 text-sm">
                    <div className="truncate font-medium">{i.name}</div>
                    {i.size && <div className="text-xs text-ink-soft">{i.size}</div>}
                  </div>
                  <div className="text-sm tabular-nums">{formatIDR(i.price * i.qty)}</div>
                </li>
              ))}
            </ul>
            <dl className="mt-6 space-y-2 border-t border-line pt-5 text-sm">
              <Row label={c.subtotal} value={formatIDR(order.subtotal)} />
              <Row label={c.shipping} value={formatIDR(order.shippingFee)} />
            </dl>
            <div className="mt-3 flex items-baseline justify-between border-t border-line pt-3">
              <span className="text-sm text-ink-muted">{c.total}</span>
              <span className="font-display text-3xl tabular-nums">{formatIDR(order.total)}</span>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between">
      <dt className="text-ink-muted">{label}</dt>
      <dd className="tabular-nums">{value}</dd>
    </div>
  );
}
