"use client";

import Link from "next/link";
import { useLocale } from "@/lib/locale-provider";
import { formatIDR, cn } from "@/lib/utils";
import { PageHeader } from "@/components/products/page-header";

const orders = [
  {
    id: "PW2604180241",
    date: "18 Apr 2026",
    status: "delivered",
    total: 96000,
    items: ["CeraMON Barrier Moistfull Gel 50mL", "Reset & Restart Versatile Oil Serum"],
    courier: "JNE REG · 1299829821",
  },
  {
    id: "PW2605020388",
    date: "02 Mei 2026",
    status: "shipping",
    total: 95220,
    items: ["Glowing Set (CeraMON 50mL + Reset & Restart Oil)"],
    courier: "SiCepat · 9876543210",
  },
  {
    id: "PW2605080414",
    date: "08 Mei 2026",
    status: "processing",
    total: 18000,
    items: ["Prettywell Confident Clay Mask"],
    courier: "Belum ada",
  },
];

const statusLabel = {
  id: { processing: "Diproses", shipping: "Dikirim", delivered: "Selesai" },
  en: { processing: "Processing", shipping: "Shipping", delivered: "Delivered" },
};

const statusTone = {
  processing: "bg-bone text-ink-muted",
  shipping: "bg-brand-tint text-brand",
  delivered: "bg-sage/30 text-ink",
};

export function OrdersView() {
  const { t, locale } = useLocale();
  return (
    <>
      <PageHeader
        eyebrow={locale === "id" ? "Akun" : "Account"}
        title={
          locale === "id"
            ? ["Pesanan", "kamu, dari", "yang baru."]
            : ["Your orders,", "newest", "first."]
        }
      />
      <section className="container-bleed py-12">
        <div className="grid grid-cols-12 gap-x-6 gap-y-10">
          <aside className="col-span-12 lg:col-span-3">
            <ul className="text-sm">
              <li><Link href="/account/orders" className="block py-2.5 font-medium text-brand">{t.nav.orders}</Link></li>
              <li><Link href="/account/orders" className="block py-2.5 text-ink hover:text-brand">{t.nav.tracking}</Link></li>
              <li><Link href="/account/login" className="block py-2.5 text-ink hover:text-brand">{locale === "id" ? "Profil" : "Profile"}</Link></li>
              <li><Link href="/account/login" className="block py-2.5 text-ink-soft hover:text-brand">{t.nav.logout}</Link></li>
            </ul>
          </aside>

          <div className="col-span-12 lg:col-span-9 space-y-6">
            {orders.map((o) => (
              <article key={o.id} className="border border-line p-6 lg:p-8 bg-paper">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="eyebrow text-ink-soft">{o.date}</div>
                    <div className="mt-1 font-display text-xl">{o.id}</div>
                  </div>
                  <span
                    className={cn(
                      "px-3 h-7 inline-flex items-center text-eyebrow",
                      statusTone[o.status as keyof typeof statusTone],
                    )}
                  >
                    {statusLabel[locale][o.status as keyof typeof statusLabel.id]}
                  </span>
                </div>
                <div className="hairline my-5" />
                <div className="flex flex-wrap items-end justify-between gap-6">
                  <div>
                    <div className="eyebrow text-ink-soft">
                      {locale === "id" ? "Produk" : "Items"}
                    </div>
                    <ul className="mt-2 text-sm space-y-1">
                      {o.items.map((it, i) => (
                        <li key={i}>{it}</li>
                      ))}
                    </ul>
                    <div className="mt-3 text-xs text-ink-soft">
                      {locale === "id" ? "Kurir" : "Courier"}: {o.courier}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="eyebrow text-ink-soft">{t.cart.total}</div>
                    <div className="font-display text-2xl tabular-nums">{formatIDR(o.total)}</div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
