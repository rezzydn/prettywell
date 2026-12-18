"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  Banknote,
  Check,
  Clock,
  Copy,
  CreditCard,
  Home,
  MapPin,
  MessageCircle,
  Package,
  Printer,
  RefreshCw,
  Truck,
  X,
  type LucideIcon,
} from "lucide-react";
import { useLocale } from "@/lib/locale-provider";
import { useSiteContact } from "@/components/common/site-contact";
import { SHIPPING, type ShippingKey } from "@/lib/shipping";
import { paymentMethod } from "@/lib/payment-methods";
import { assetUrl } from "@/lib/assets";
import { cn, formatIDR } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Steps } from "@/components/cart/checkout-steps";

export type OrderViewData = {
  number: string;
  status: "PENDING" | "PAID" | "EXPIRED" | "CANCELLED";
  paymentMethod: "VA" | "EWALLET" | "QRIS" | "COD";
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  shippingMethod: string;
  subtotal: number;
  shippingFee: number;
  discount: number;
  promoCode: string | null;
  total: number;
  invoiceUrl: string | null;
  invoiceExpiresAt: string | null;
  paidAt: string | null;
  paidChannel: string | null;
  createdAt: string;
  fulfillment: "UNFULFILLED" | "PACKED" | "SHIPPED" | "DELIVERED";
  /** Display name, e.g. "J&T Express". */
  courier: string | null;
  trackingNumber: string | null;
  /** The courier's own tracking page, when known. */
  trackUrl: string | null;
  packedAt: string | null;
  shippedAt: string | null;
  deliveredAt: string | null;
  items: { name: string; size: string; qty: number; price: number; image: string }[];
};


const copy = {
  id: {
    PAID: { title: "Pembayaran diterima.", body: "Terima kasih! Pesananmu kami proses dalam 1×24 jam kerja, lalu kami kabari nomor resinya." },
    PENDING: { title: "Menunggu pembayaran.", body: "Selesaikan pembayaran sebelum batas waktu, lalu pesananmu langsung kami proses." },
    PENDING_COD: { title: "Pesananmu sudah masuk.", body: "Bayar tunai saat paket sampai. Kami konfirmasi via WhatsApp sebelum mengirim." },
    EXPIRED: { title: "Waktu pembayaran habis.", body: "Tagihan ini sudah kedaluwarsa dan tidak ada dana yang ditarik. Silakan buat pesanan baru." },
    CANCELLED: { title: "Pesanan dibatalkan.", body: "Kami tidak bisa membuat tagihan untuk pesanan ini. Tidak ada dana yang ditarik, silakan coba lagi." },
    PACKED: { title: "Pesananmu sedang dikemas.", body: "Paketmu sudah kami siapkan. Nomor resi muncul di halaman ini begitu paket diserahkan ke kurir." },
    SHIPPED: { title: "Pesananmu dalam perjalanan.", body: "Paketmu sudah di kurir. Lacak posisinya dengan nomor resi di bawah." },
    DELIVERED: { title: "Pesananmu sudah sampai.", body: "Semoga cocok di kulitmu! Kalau ada yang kurang pas dengan paketnya, kabari kami lewat WhatsApp." },
    codCash: (total: string) => `Siapkan uang tunai ${total} saat paket sampai.`,
    track: {
      title: "Lacak paket",
      courier: "Kurir",
      resi: "Nomor resi",
      copy: "Salin resi",
      copied: "Tersalin",
      open: (name: string) => `Lacak di situs ${name}`,
      hint: "Salin nomor resi, lalu tempel di halaman pelacakan kurir.",
      shippedOn: "Dikirim",
      deliveredOn: "Sampai",
    },
    arrived: "Sampai",
    pay: "Bayar sekarang",
    payBy: "Bayar sebelum",
    left: (h: number, m: number) => (h > 0 ? `sisa ${h} jam ${m} menit` : `sisa ${m} menit`),
    checking: "Mengecek status pembayaran…",
    paidVia: "Dibayar via",
    order: "No. pesanan",
    copied: "Tersalin",
    placed: "Dibuat",
    shipTo: "Detail pengiriman",
    recipient: "Penerima",
    contact: "Kontak",
    address: "Alamat",
    courier: "Pengiriman",
    eta: "Estimasi tiba",
    payment: "Pembayaran",
    method: "Metode",
    status: "Status",
    summary: "Ringkasan pesanan",
    subtotal: "Subtotal",
    discount: "Diskon",
    shipping: "Ongkir",
    total: "Total",
    refresh: "Sudah bayar? Cek lagi",
    shop: "Belanja lagi",
    retry: "Kembali ke keranjang",
    print: "Cetak / simpan PDF",
    help: "Ada pertanyaan soal pesanan ini?",
    chat: "Chat kami di WhatsApp",
    statusLabel: { PAID: "Lunas", PENDING: "Menunggu", PENDING_COD: "Bayar di tempat", EXPIRED: "Kedaluwarsa", CANCELLED: "Dibatalkan" },
    timeline: {
      placed: "Pesanan dibuat",
      paid: "Pembayaran diterima",
      confirm: "Konfirmasi via WhatsApp",
      packed: "Dikemas",
      shipped: "Dikirim",
      delivered: "Sampai",
      cod: "Bayar saat paket tiba",
    },
  },
  en: {
    PAID: { title: "Payment received.", body: "Thank you! We process orders within 1×24 working hours, then send you the tracking number." },
    PENDING: { title: "Waiting for payment.", body: "Complete the payment before it expires and we'll start on your order right away." },
    PENDING_COD: { title: "Your order is in.", body: "Pay in cash when it arrives. We'll confirm on WhatsApp before shipping." },
    EXPIRED: { title: "Payment window closed.", body: "This invoice expired and nothing was charged. Please place a new order." },
    CANCELLED: { title: "Order cancelled.", body: "We couldn't create a payment for this order. Nothing was charged; please try again." },
    PACKED: { title: "Your order is being packed.", body: "We're getting your parcel ready. The tracking number shows up here once it's with the courier." },
    SHIPPED: { title: "Your order is on its way.", body: "Your parcel is with the courier. Track it with the number below." },
    DELIVERED: { title: "Your order has arrived.", body: "We hope your skin loves it! If anything about the parcel isn't right, message us on WhatsApp." },
    codCash: (total: string) => `Have ${total} in cash ready when it arrives.`,
    track: {
      title: "Track your parcel",
      courier: "Courier",
      resi: "Tracking number",
      copy: "Copy number",
      copied: "Copied",
      open: (name: string) => `Track on ${name}`,
      hint: "Copy the tracking number, then paste it on the courier's tracking page.",
      shippedOn: "Shipped",
      deliveredOn: "Delivered",
    },
    arrived: "Delivered",
    pay: "Pay now",
    payBy: "Pay before",
    left: (h: number, m: number) => (h > 0 ? `${h}h ${m}m left` : `${m}m left`),
    checking: "Checking your payment…",
    paidVia: "Paid via",
    order: "Order no.",
    copied: "Copied",
    placed: "Placed",
    shipTo: "Delivery details",
    recipient: "Recipient",
    contact: "Contact",
    address: "Address",
    courier: "Shipping",
    eta: "Estimated arrival",
    payment: "Payment",
    method: "Method",
    status: "Status",
    summary: "Order summary",
    subtotal: "Subtotal",
    discount: "Discount",
    shipping: "Shipping",
    total: "Total",
    refresh: "Already paid? Check again",
    shop: "Keep shopping",
    retry: "Back to cart",
    print: "Print / save PDF",
    help: "Questions about this order?",
    chat: "Chat with us on WhatsApp",
    statusLabel: { PAID: "Paid", PENDING: "Pending", PENDING_COD: "Cash on delivery", EXPIRED: "Expired", CANCELLED: "Cancelled" },
    timeline: {
      placed: "Order placed",
      paid: "Payment received",
      confirm: "WhatsApp confirmation",
      packed: "Packed",
      shipped: "Shipped",
      delivered: "Delivered",
      cod: "Pay when it arrives",
    },
  },
} as const;

export function OrderView({ order }: { order: OrderViewData }) {
  const { locale } = useLocale();
  const { whatsapp: WHATSAPP } = useSiteContact();
  const router = useRouter();
  const c = copy[locale];
  const key = order.status === "PENDING" && order.paymentMethod === "COD" ? "PENDING_COD" : order.status;
  const good = order.status === "PAID" || key === "PENDING_COD";
  // Once packing starts, the headline follows the parcel instead of the payment.
  const stage = good && order.fulfillment !== "UNFULFILLED" ? order.fulfillment : null;
  const state = stage ? c[stage] : c[key];
  const tracking = !!order.trackingNumber && (stage === "SHIPPED" || stage === "DELIVERED");
  const bad = order.status === "EXPIRED" || order.status === "CANCELLED";
  const waiting = key === "PENDING";
  const ship = SHIPPING[order.shippingMethod as ShippingKey];
  const method = paymentMethod(order.paymentMethod);
  const dateFmt = new Intl.DateTimeFormat(locale === "id" ? "id-ID" : "en-GB", { dateStyle: "medium", timeStyle: "short" });
  const fmt = (iso: string) => dateFmt.format(new Date(iso));

  // Back from Xendit the webhook can trail the redirect by a few seconds: re-check quietly.
  const [polls, setPolls] = useState(0);
  const polling = waiting && !!order.invoiceUrl && polls < 24;
  useEffect(() => {
    if (!polling) return;
    const t = setTimeout(() => {
      router.refresh();
      setPolls((n) => n + 1);
    }, 5000);
    return () => clearTimeout(t);
  }, [polling, polls, router]);

  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(t);
  }, []);
  const remaining =
    waiting && order.invoiceExpiresAt && now !== null
      ? Math.max(0, new Date(order.invoiceExpiresAt).getTime() - now)
      : null;

  const [copied, setCopied] = useState(false);
  const copyNumber = async () => {
    try {
      await navigator.clipboard.writeText(order.number);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard blocked; the number is still selectable */
    }
  };

  const StatusIcon = good ? Check : bad ? X : Clock;
  const waText = encodeURIComponent(
    locale === "id" ? `Halo Prettywell, saya mau tanya soal pesanan ${order.number}.` : `Hi Prettywell, I have a question about order ${order.number}.`,
  );

  return (
    <section className="container-bleed pt-8 pb-20 lg:pt-12 lg:pb-24">
      <div className="print:hidden">
        <Steps
          items={[
            { label: locale === "id" ? "Keranjang" : "Cart", state: "done" },
            { label: locale === "id" ? "Detail & bayar" : "Details & payment", state: "done" },
            { label: locale === "id" ? "Selesai" : "Done", state: good ? "done" : "current" },
          ]}
        />
      </div>

      <div className="mt-8 grid grid-cols-1 gap-x-12 gap-y-6 lg:mt-10 lg:grid-cols-[minmax(0,1fr)_380px] xl:grid-cols-[minmax(0,1fr)_420px] xl:gap-x-16">
        <div className="min-w-0 space-y-4">
          {/* Status */}
          <div
            aria-live="polite"
            className={cn(
              "rounded-2xl border p-6 sm:p-8",
              good ? "border-brand/25 bg-brand-tint" : bad ? "border-line bg-bone/50" : "border-line bg-paper",
            )}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span
                className={cn(
                  "inline-flex h-12 w-12 items-center justify-center rounded-full",
                  good ? "bg-brand text-paper" : bad ? "bg-ink text-paper" : "bg-brand-tint text-brand",
                )}
              >
                <StatusIcon className="h-5 w-5" strokeWidth={2.5} aria-hidden />
              </span>
              <button
                type="button"
                onClick={copyNumber}
                className="group inline-flex h-9 items-center gap-2 rounded-full border border-line bg-paper px-3.5 text-xs text-ink-muted transition-colors hover:border-brand/40 hover:text-ink print:border-0 print:px-0"
                aria-label={`${c.order} ${order.number}`}
              >
                <span className="text-ink-soft">{c.order}</span>
                <span className="font-medium tabular-nums tracking-wide text-ink">{order.number}</span>
                <span className="print:hidden" aria-live="polite">
                  {copied ? (
                    <Check className="h-3.5 w-3.5 text-brand" aria-label={c.copied} />
                  ) : (
                    <Copy className="h-3.5 w-3.5 opacity-60 group-hover:opacity-100" aria-hidden />
                  )}
                </span>
              </button>
            </div>

            <h1 className="mt-5 font-display text-4xl tracking-tight md:text-5xl">{state.title}</h1>
            <p className="mt-3 max-w-xl leading-relaxed text-ink-muted pretty">
              {state.body}
              {stage === "SHIPPED" && key === "PENDING_COD" && <> {c.codCash(formatIDR(order.total))}</>}
            </p>

            {(order.paidAt || (waiting && order.invoiceExpiresAt)) && (
              <div className="mt-5 flex flex-wrap gap-2 text-sm">
                {order.paidAt && (
                  <Pill icon={Check}>
                    {c.paidVia} {order.paidChannel ?? method.title} · {fmt(order.paidAt)}
                  </Pill>
                )}
                {waiting && order.invoiceExpiresAt && (
                  <Pill icon={Clock} tone="warn">
                    {c.payBy} {fmt(order.invoiceExpiresAt)}
                    {remaining !== null && remaining > 0 && (
                      <span className="font-medium">
                        {" "}· {c.left(Math.floor(remaining / 3_600_000), Math.floor((remaining % 3_600_000) / 60_000))}
                      </span>
                    )}
                  </Pill>
                )}
              </div>
            )}

            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap print:hidden">
              {order.invoiceUrl ? (
                <>
                  <Button asChild size="lg" className="rounded-xl">
                    <a href={order.invoiceUrl}>
                      <CreditCard className="h-4 w-4" aria-hidden />
                      {c.pay} · {formatIDR(order.total)}
                    </a>
                  </Button>
                  <Button variant="outline" size="lg" className="rounded-xl" onClick={() => router.refresh()}>
                    <RefreshCw className={cn("h-4 w-4", polling && "animate-spin [animation-duration:2s]")} aria-hidden />
                    {c.refresh}
                  </Button>
                </>
              ) : bad ? (
                <Button asChild size="lg" className="rounded-xl">
                  <Link href="/cart">{c.retry}</Link>
                </Button>
              ) : (
                <Button asChild size="lg" className="rounded-xl">
                  <Link href="/products">{c.shop}</Link>
                </Button>
              )}
            </div>
            {polling && <p className="mt-3 text-xs text-ink-soft print:hidden">{c.checking}</p>}
          </div>

          {/* Progress */}
          {!bad && <Timeline order={order} labels={c.timeline} fmt={fmt} />}

          {tracking && <TrackCard order={order} labels={c.track} fmt={fmt} />}

          {/* Delivery + payment */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Panel icon={MapPin} title={c.shipTo}>
              <dl className="space-y-4 text-sm">
                <Item label={c.recipient}>{order.name}</Item>
                <Item label={c.contact}>
                  {order.phone}
                  <br />
                  <span className="break-all">{order.email}</span>
                </Item>
                <Item label={c.address}>
                  {order.address}
                  <br />
                  {order.city}
                </Item>
                {ship && (
                  <Item label={c.courier}>
                    <span className="inline-flex items-center gap-1.5">
                      <Truck className="h-3.5 w-3.5 text-brand" aria-hidden />
                      {ship.label[locale]}
                    </span>
                    {order.deliveredAt && stage === "DELIVERED" ? (
                      <span className="mt-0.5 block text-xs text-ink-soft">
                        {c.arrived} {fmt(order.deliveredAt)}
                      </span>
                    ) : (
                      !bad && (
                        <span className="mt-0.5 block text-xs text-ink-soft">
                          {c.eta}{" "}
                          {arrival(order.shippingMethod as ShippingKey, order.shippedAt ?? order.paidAt ?? order.createdAt, locale)}
                        </span>
                      )
                    )}
                  </Item>
                )}
              </dl>
            </Panel>

            <Panel icon={CreditCard} title={c.payment}>
              <dl className="space-y-4 text-sm">
                <Item label={c.method}>
                  <span className="block">{method.title}</span>
                  <span className="mt-2 flex flex-wrap items-center gap-1.5">
                    {method.logos.map((l) => (
                      <span key={l.src} className="inline-flex h-7 items-center rounded-md bg-white px-2 ring-1 ring-ink/10">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={assetUrl(l.src)} alt={l.alt} className="h-3.5 w-auto max-w-[52px] object-contain" />
                      </span>
                    ))}
                    {order.paymentMethod === "COD" && (
                      <span className="inline-flex h-7 items-center gap-1.5 rounded-md bg-white px-2 text-[11px] font-medium ring-1 ring-ink/10">
                        <Banknote className="h-3.5 w-3.5 text-brand" aria-hidden />
                        {locale === "id" ? "Tunai" : "Cash"}
                      </span>
                    )}
                  </span>
                </Item>
                <Item label={c.status}>
                  <span
                    className={cn(
                      "inline-flex h-7 items-center gap-1.5 rounded-full px-3 text-xs font-medium",
                      good ? "bg-brand text-paper" : bad ? "bg-ink/10 text-ink" : "bg-peach/60 text-ink",
                    )}
                  >
                    <StatusIcon className="h-3 w-3" strokeWidth={3} aria-hidden />
                    {c.statusLabel[key]}
                  </span>
                </Item>
                <Item label={c.placed}>{fmt(order.createdAt)}</Item>
              </dl>
            </Panel>
          </div>
        </div>

        {/* Summary */}
        <aside className="lg:sticky lg:top-28 lg:self-start">
          <div className="rounded-2xl border border-line bg-bone/40 p-6 xl:p-7">
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="font-display text-2xl tracking-tight">{c.summary}</h2>
              <span className="text-xs text-ink-soft tabular-nums">
                {(() => {
                  const n = order.items.reduce((sum, i) => sum + i.qty, 0);
                  return locale === "en" && n !== 1 ? `${n} items` : `${n} item`;
                })()}
              </span>
            </div>
            <ul className="mt-5 space-y-4">
              {order.items.map((i, n) => (
                <li key={n} className="flex items-center gap-3.5">
                  <div className="relative h-16 w-16 shrink-0 rounded-lg border border-line bg-paper">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={i.image} alt="" className="h-full w-full rounded-lg object-contain" />
                    <span className="absolute -right-2 -top-2 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-ink px-1 text-[10px] font-medium tabular-nums text-paper">
                      {i.qty}
                    </span>
                  </div>
                  <div className="min-w-0 flex-1 text-sm">
                    <div className="font-medium leading-snug line-clamp-2">{i.name}</div>
                    {i.size && <div className="mt-0.5 text-xs text-ink-soft">{i.size}</div>}
                  </div>
                  <div className="text-sm tabular-nums">{formatIDR(i.price * i.qty)}</div>
                </li>
              ))}
            </ul>
            <dl className="mt-6 space-y-2.5 border-t border-line pt-5 text-sm">
              <Row label={c.subtotal} value={formatIDR(order.subtotal)} />
              {order.discount > 0 && (
                <Row
                  label={`${c.discount}${order.promoCode ? ` (${order.promoCode})` : ""}`}
                  value={`− ${formatIDR(order.discount)}`}
                  accent
                />
              )}
              <Row label={c.shipping} value={formatIDR(order.shippingFee)} />
            </dl>
            <div className="mt-4 flex items-baseline justify-between border-t border-line pt-4">
              <span className="text-sm text-ink-muted">{c.total}</span>
              <span className="font-display text-3xl tabular-nums">{formatIDR(order.total)}</span>
            </div>
            <Button
              variant="outline"
              size="md"
              className="mt-6 w-full rounded-xl print:hidden"
              onClick={() => window.print()}
            >
              <Printer className="h-4 w-4" aria-hidden />
              {c.print}
            </Button>
          </div>

          <a
            href={`https://wa.me/${WHATSAPP}?text=${waText}`}
            target="_blank"
            rel="noreferrer noopener"
            className="group mt-4 flex items-center gap-3 rounded-2xl border border-line bg-paper p-4 transition-colors hover:border-brand/40 hover:bg-brand-tint/40 print:hidden"
          >
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-tint text-brand">
              <MessageCircle className="h-4 w-4" aria-hidden />
            </span>
            <span className="min-w-0 text-sm">
              <span className="block text-ink-muted">{c.help}</span>
              <span className="block font-medium text-brand group-hover:text-brand-ink">{c.chat}</span>
            </span>
          </a>
        </aside>
      </div>
    </section>
  );
}

// ----- Pieces ------------------------------------------------------------------------------

/** Estimated arrival counted from payment (or order time for COD). */
function arrival(k: ShippingKey, fromIso: string, locale: "id" | "en") {
  const [from, to] = k === "next" ? [1, 1] : [1, 3];
  const fmt = new Intl.DateTimeFormat(locale === "id" ? "id-ID" : "en-GB", { weekday: "short", day: "numeric", month: "short" });
  const base = new Date(fromIso).getTime();
  const at = (n: number) => fmt.format(new Date(base + n * 86_400_000));
  return from === to ? at(from) : `${at(from)} – ${at(to)}`;
}

function Timeline({
  order,
  labels,
  fmt,
}: {
  order: OrderViewData;
  labels: (typeof copy)["id"]["timeline"] | (typeof copy)["en"]["timeline"];
  fmt: (iso: string) => string;
}) {
  const cod = order.paymentMethod === "COD";
  const paid = order.status === "PAID";
  const level = ["UNFULFILLED", "PACKED", "SHIPPED", "DELIVERED"].indexOf(order.fulfillment);
  type Step = { label: string; icon: LucideIcon; done: boolean; at?: string | null };
  const steps: Step[] = cod
    ? [
        { label: labels.placed, icon: Check, done: true, at: order.createdAt },
        { label: labels.packed, icon: Package, done: level >= 1, at: order.packedAt },
        { label: labels.shipped, icon: Truck, done: level >= 2, at: order.shippedAt },
        { label: labels.cod, icon: Banknote, done: level >= 3, at: order.deliveredAt },
      ]
    : [
        { label: labels.placed, icon: Check, done: true, at: order.createdAt },
        { label: labels.paid, icon: CreditCard, done: paid, at: order.paidAt },
        { label: labels.packed, icon: Package, done: paid && level >= 1, at: order.packedAt },
        { label: labels.shipped, icon: Truck, done: paid && level >= 2, at: order.shippedAt },
        { label: labels.delivered, icon: Home, done: paid && level >= 3, at: order.deliveredAt },
      ];
  // The first step not done yet is the one in progress.
  const current = steps.findIndex((s) => !s.done);
  return (
    <div className="rounded-2xl border border-line bg-paper p-5 sm:p-7 print:hidden">
      <ol className={cn("grid", steps.length === 5 ? "grid-cols-5" : "grid-cols-4")}>
        {steps.map((s, i) => {
          const state = s.done ? "done" : i === current ? "current" : "todo";
          const Icon = state === "done" ? Check : s.icon;
          return (
            <li key={s.label} className="relative flex flex-col items-center text-center" aria-current={state === "current" ? "step" : undefined}>
              {i > 0 && (
                <span
                  aria-hidden
                  className={cn(
                    "absolute right-1/2 top-4 h-0.5 w-full -translate-y-1/2",
                    state === "todo" ? "bg-line" : "bg-brand",
                  )}
                />
              )}
              <span
                className={cn(
                  "relative inline-flex h-8 w-8 items-center justify-center rounded-full",
                  state === "done" && "bg-brand text-paper",
                  state === "current" && "bg-paper text-brand ring-2 ring-brand",
                  state === "todo" && "bg-bone text-ink-soft",
                )}
              >
                <Icon className="h-3.5 w-3.5" strokeWidth={state === "done" ? 3 : 2.25} aria-hidden />
                {state === "current" && (
                  <span className="absolute inset-0 rounded-full ring-2 ring-brand/30 motion-safe:animate-ping [animation-duration:2.4s]" aria-hidden />
                )}
              </span>
              <span
                className={cn(
                  "mt-2.5 px-1 text-[11px] leading-tight sm:text-xs",
                  state === "todo" ? "text-ink-soft" : "font-medium text-ink",
                )}
              >
                {s.label}
              </span>
              {s.done && s.at && (
                <span className="mt-1 hidden px-1 text-[10px] leading-tight text-ink-soft tabular-nums sm:block">{fmt(s.at)}</span>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function TrackCard({
  order,
  labels,
  fmt,
}: {
  order: OrderViewData;
  labels: (typeof copy)["id"]["track"] | (typeof copy)["en"]["track"];
  fmt: (iso: string) => string;
}) {
  const [copied, setCopied] = useState(false);
  const copyResi = async () => {
    try {
      await navigator.clipboard.writeText(order.trackingNumber ?? "");
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard blocked; the number is still selectable */
    }
  };
  return (
    <section aria-labelledby="track-h" className="rounded-2xl border border-brand/25 bg-paper p-5 sm:p-7">
      <div className="mb-5 flex items-center gap-3">
        <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-brand text-paper" aria-hidden>
          <Truck className="h-3.5 w-3.5" strokeWidth={2.25} />
        </span>
        <h2 id="track-h" className="font-display text-xl tracking-tight sm:text-2xl">
          {labels.title}
        </h2>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <dl className="grid grid-cols-2 gap-x-8 gap-y-3 text-sm sm:flex sm:gap-x-10">
          <div>
            <dt className="text-xs text-ink-soft">{labels.courier}</dt>
            <dd className="mt-1 font-medium text-ink">{order.courier}</dd>
          </div>
          {order.shippedAt && (
            <div>
              <dt className="text-xs text-ink-soft">{order.deliveredAt ? labels.deliveredOn : labels.shippedOn}</dt>
              <dd className="mt-1 text-ink tabular-nums">{fmt(order.deliveredAt ?? order.shippedAt)}</dd>
            </div>
          )}
          <div className="col-span-2">
            <dt className="text-xs text-ink-soft">{labels.resi}</dt>
            <dd className="mt-1 font-mono text-lg tracking-wide text-ink select-all">{order.trackingNumber}</dd>
          </div>
        </dl>

        <div className="flex flex-col gap-2 sm:items-end print:hidden">
          <button
            type="button"
            onClick={copyResi}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-line px-4 text-sm text-ink transition-colors hover:border-brand/40"
          >
            {copied ? <Check className="h-4 w-4 text-brand" aria-hidden /> : <Copy className="h-4 w-4" aria-hidden />}
            <span aria-live="polite">{copied ? labels.copied : labels.copy}</span>
          </button>
          {order.trackUrl && order.courier && (
            <a
              href={order.trackUrl}
              target="_blank"
              rel="noreferrer noopener"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-brand px-4 text-sm text-paper transition-colors hover:bg-brand-ink"
            >
              {labels.open(order.courier)}
              <ArrowUpRight className="h-4 w-4" aria-hidden />
            </a>
          )}
        </div>
      </div>
      {order.trackUrl && <p className="mt-4 text-xs text-ink-soft print:hidden">{labels.hint}</p>}
    </section>
  );
}

function Panel({ icon: Icon, title, children }: { icon: LucideIcon; title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-line bg-paper p-5 sm:p-7">
      <div className="mb-5 flex items-center gap-3">
        <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-brand text-paper" aria-hidden>
          <Icon className="h-3.5 w-3.5" strokeWidth={2.25} />
        </span>
        <h2 className="font-display text-xl tracking-tight sm:text-2xl">{title}</h2>
      </div>
      {children}
    </section>
  );
}

function Item({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="text-xs text-ink-soft">{label}</dt>
      <dd className="mt-1 leading-relaxed text-ink">{children}</dd>
    </div>
  );
}

function Pill({ icon: Icon, tone, children }: { icon: LucideIcon; tone?: "warn"; children: React.ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex min-h-8 items-center gap-2 rounded-full px-3.5 py-1 text-[13px]",
        tone === "warn" ? "bg-peach/50 text-ink" : "bg-paper/80 text-ink ring-1 ring-brand/15",
      )}
    >
      <Icon className={cn("h-3.5 w-3.5 shrink-0", tone === "warn" ? "text-ink" : "text-brand")} aria-hidden />
      <span>{children}</span>
    </span>
  );
}

function Row({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="flex items-center justify-between">
      <dt className={accent ? "text-brand" : "text-ink-muted"}>{label}</dt>
      <dd className={cn("tabular-nums", accent && "text-brand")}>{value}</dd>
    </div>
  );
}
