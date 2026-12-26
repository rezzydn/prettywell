import { configuredOrigin } from "@/lib/site-url";
import Link from "next/link";
import { notFound } from "next/navigation";
import { headers } from "next/headers";
import { ArrowLeft, ArrowUpRight, Mail, MessageCircle } from "lucide-react";
import { prisma } from "@/lib/db";
import { refreshOrder } from "@/lib/orders";
import { assetUrl } from "@/lib/assets";
import { formatIDR } from "@/lib/utils";
import { AdminPageHeader } from "@/components/admin/page-header";
import { StatusPill } from "@/components/admin/status-pill";
import { canFulfill, orderStatus, paidWith, shippingLabel, waDigits, wib } from "@/lib/admin-orders";
import { FulfillmentPanel } from "@/components/admin/fulfillment-panel";
import { requireAdmin } from "@/lib/admin-guard";

function siteOrigin() {
  const fromEnv = configuredOrigin();
  if (fromEnv) return fromEnv;
  const h = headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3001";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: { number: string } }) {
  return { title: `Pesanan ${params.number}` };
}

export default async function AdminOrderPage({ params }: { params: { number: string } }) {
  await requireAdmin();
  const found = await prisma.order.findUnique({ where: { number: params.number } });
  if (!found) notFound();
  // Pending online orders ask Xendit directly, in case a webhook was missed.
  const order = await refreshOrder(found);
  const items = await prisma.orderItem.findMany({ where: { orderId: order.id }, orderBy: { id: "asc" } });

  const s = orderStatus(order);
  const wa = waDigits(order.phone);
  const qty = items.reduce((n, i) => n + i.qty, 0);
  const waText = `Halo kak ${order.name.split(" ")[0]}, ini dari Prettywell soal pesanan ${order.number}.`;

  const timeline: { label: string; at: Date | null; note?: string }[] = [
    { label: "Pesanan dibuat", at: order.createdAt },
    order.status === "PAID"
      ? { label: "Dibayar", at: order.paidAt, note: paidWith(order) }
      : order.status === "PENDING" && order.paymentMethod !== "COD"
        ? { label: "Batas bayar", at: order.invoiceExpiresAt }
        : order.status === "EXPIRED"
          ? { label: "Kedaluwarsa", at: order.updatedAt, note: "Stok dan kuota promo sudah dikembalikan" }
          : order.status === "CANCELLED"
            ? { label: "Dibatalkan", at: order.updatedAt }
            : { label: "Dibayar saat diterima (COD)", at: null },
  ];

  return (
    <div className="max-w-[1100px] mx-auto">
      <Link
        href="/admin/orders"
        className="mb-6 inline-flex items-center gap-1.5 text-[13px] text-ink-soft transition-colors hover:text-ink"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
        Semua pesanan
      </Link>

      <AdminPageHeader
        eyebrow={wib(order.createdAt)}
        title={order.number}
        actions={<StatusPill tone={s.tone} className="text-[12px] px-3 py-1">{s.label}</StatusPill>}
      />

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-10">
        <div className="space-y-8 min-w-0">
          <section aria-labelledby="items-h" className="bg-paper border border-line">
            <h2 id="items-h" className="flex items-baseline justify-between border-b border-line px-5 py-3.5 text-[13px] font-medium">
              Produk
              <span className="text-[12px] font-normal text-ink-soft tabular-nums">{qty} item</span>
            </h2>
            <ul className="divide-y divide-line">
              {items.map((i) => (
                <li key={i.id} className="flex items-center gap-4 px-5 py-4">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={assetUrl(i.image)} alt="" className="h-14 w-14 shrink-0 rounded-md bg-bone object-cover" />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[14px] text-ink">
                      {i.productId ? (
                        <Link href={`/admin/products/${i.productId}`} className="hover:text-brand">
                          {i.name}
                        </Link>
                      ) : (
                        i.name
                      )}
                    </div>
                    <div className="text-[12px] text-ink-soft">{[i.variantName, i.size].filter(Boolean).join(" · ")}</div>
                  </div>
                  <div className="text-right text-[13px] tabular-nums">
                    <div className="text-ink">{formatIDR(i.price * i.qty)}</div>
                    <div className="text-[11px] text-ink-soft">
                      {i.qty} × {formatIDR(i.price)}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <dl className="space-y-1.5 border-t border-line px-5 py-4 text-[13px]">
              <Row label="Subtotal" value={formatIDR(order.subtotal)} />
              <Row label={`Ongkir · ${shippingLabel(order.shippingMethod)}`} value={formatIDR(order.shippingFee)} />
              {order.discount > 0 && <Row label={`Diskon${order.promoCode ? ` · ${order.promoCode}` : ""}`} value={`−${formatIDR(order.discount)}`} />}
              <div className="flex justify-between border-t border-line pt-2.5 mt-2.5 text-[15px] font-medium">
                <dt>Total</dt>
                <dd className="tabular-nums">{formatIDR(order.total)}</dd>
              </div>
            </dl>
          </section>

          <section aria-labelledby="pay-h" className="bg-paper border border-line">
            <h2 id="pay-h" className="border-b border-line px-5 py-3.5 text-[13px] font-medium">
              Pembayaran
            </h2>
            <ol className="px-5 py-4 space-y-3">
              {timeline.map((t) => (
                <li key={t.label} className="flex gap-3 text-[13px]">
                  <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-brand/70" aria-hidden />
                  <div>
                    <div className="text-ink">
                      {t.label}
                      {t.at && <span className="text-ink-soft tabular-nums"> · {wib(t.at)}</span>}
                    </div>
                    {t.note && <div className="text-[12px] text-ink-soft">{t.note}</div>}
                  </div>
                </li>
              ))}
            </ol>
            {order.xenditInvoiceId && (
              <p className="border-t border-line px-5 py-3 text-[11px] text-ink-soft">
                Invoice Xendit <span className="font-mono text-ink-muted select-all">{order.xenditInvoiceId}</span>
              </p>
            )}
          </section>
        </div>

        <aside className="space-y-8">
          <FulfillmentPanel
            d={{
              number: order.number,
              fulfillment: order.fulfillment,
              allowed: canFulfill(order),
              cod: order.paymentMethod === "COD",
              courier: order.courier,
              trackingNumber: order.trackingNumber,
              packedAt: order.packedAt?.toISOString() ?? null,
              shippedAt: order.shippedAt?.toISOString() ?? null,
              deliveredAt: order.deliveredAt?.toISOString() ?? null,
              wa,
              buyerFirstName: order.name.split(" ")[0],
              trackUrl: `${siteOrigin()}/order/${order.id}`,
            }}
          />

          <section aria-labelledby="ship-h" className="bg-paper border border-line">
            <h2 id="ship-h" className="border-b border-line px-5 py-3.5 text-[13px] font-medium">
              Kirim ke
            </h2>
            <div className="px-5 py-4 text-[14px] leading-relaxed">
              <div className="font-medium text-ink">{order.name}</div>
              <div className="text-ink-muted tabular-nums">{order.phone}</div>
              <p className="mt-2 whitespace-pre-line text-ink">{order.address}</p>
              <p className="text-ink">
                {order.city} {order.postalCode}
              </p>
              <p className="mt-3 text-[12px] text-ink-soft">{shippingLabel(order.shippingMethod)}</p>
            </div>
          </section>

          <section aria-labelledby="contact-h" className="space-y-2">
            <h2 id="contact-h" className="sr-only">
              Hubungi pembeli
            </h2>
            {wa && (
              <a
                href={`https://wa.me/${wa}?text=${encodeURIComponent(waText)}`}
                target="_blank"
                rel="noreferrer noopener"
                className="flex h-11 items-center justify-center gap-2 rounded-full bg-brand px-5 text-[13px] text-paper transition-colors hover:bg-brand-ink"
              >
                <MessageCircle className="h-4 w-4" aria-hidden />
                WhatsApp pembeli
              </a>
            )}
            <a
              href={`mailto:${order.email}?subject=${encodeURIComponent(`Pesanan ${order.number}`)}`}
              className="flex h-11 items-center justify-center gap-2 rounded-full border border-line px-5 text-[13px] text-ink transition-colors hover:border-ink/40"
            >
              <Mail className="h-4 w-4" aria-hidden />
              <span className="truncate">{order.email}</span>
            </a>
            <a
              href={`/order/${order.id}`}
              target="_blank"
              rel="noreferrer"
              className="flex h-11 items-center justify-center gap-1.5 text-[13px] text-ink-soft transition-colors hover:text-ink"
            >
              Halaman pesanan pembeli
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
            </a>
          </section>
        </aside>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4 text-ink-muted">
      <dt>{label}</dt>
      <dd className="tabular-nums text-ink">{value}</dd>
    </div>
  );
}
