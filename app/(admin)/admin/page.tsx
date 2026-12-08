import Link from "next/link";
import {
  ArrowUpRight,
  Banknote,
  ShoppingBag,
  Users,
  PackageCheck,
  Sparkles,
  Plus,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { AdminPageHeader } from "@/components/admin/page-header";
import { KpiCard } from "@/components/admin/kpi-card";
import { RevenueChart } from "@/components/admin/revenue-chart";
import { StatusPill } from "@/components/admin/status-pill";
import {
  customers,
  formatRupiah,
  formatRupiahShort,
  orders,
  orderStatusLabel,
  revenueSeries,
  buildTopProducts,
} from "@/lib/admin-data";
import { listProducts } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const topProducts = buildTopProducts(await listProducts());
  const totalRevenue = revenueSeries.reduce((s, d) => s + d.revenue, 0);
  const totalOrders = revenueSeries.reduce((s, d) => s + d.orders, 0);
  const newCustomers = 18;
  const aov = Math.round(totalRevenue / totalOrders);

  const recentOrders = orders.slice(0, 6);

  // Sparkline series
  const revSpark = revenueSeries.map((d) => d.revenue);
  const orderSpark = revenueSeries.map((d) => d.orders);

  return (
    <div className="max-w-[1280px] mx-auto">
      <AdminPageHeader
        eyebrow="Studio · Beranda"
        title="Selamat datang kembali, Intan"
        description="Ringkasan singkat performa toko, pesanan, dan stok yang membutuhkan perhatian."
        actions={
          <>
            <Link
              href="/admin/orders"
              className="inline-flex h-9 items-center gap-1.5 px-3 border border-line text-[13px] text-ink-soft hover:text-ink hover:bg-bone transition-colors"
            >
              Buka pesanan
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
            <Button asChild size="sm" variant="primary" shape="square">
              <Link href="/admin/products">
                <Plus className="h-3.5 w-3.5" />
                Tambah produk
              </Link>
            </Button>
          </>
        }
      />

      {/* KPI grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 lg:gap-5">
        <KpiCard
          label="Pendapatan 14H"
          value={formatRupiahShort(totalRevenue)}
          delta={{ value: "+18.4%", positive: true, hint: "vs periode sebelumnya" }}
          icon={Banknote}
          spark={revSpark}
        />
        <KpiCard
          label="Pesanan 14H"
          value={totalOrders.toLocaleString("id-ID")}
          delta={{ value: "+12.1%", positive: true, hint: "vs periode sebelumnya" }}
          icon={ShoppingBag}
          spark={orderSpark}
        />
        <KpiCard
          label="Rata-rata Pesanan"
          value={formatRupiahShort(aov)}
          delta={{ value: "+5.7%", positive: true }}
          icon={PackageCheck}
        />
        <KpiCard
          label="Pelanggan Baru"
          value={String(newCustomers)}
          delta={{ value: "−3.2%", positive: false, hint: "minggu ini" }}
          icon={Users}
        />
      </div>

      {/* Chart + actionable side panel */}
      <div className="mt-5 lg:mt-6 grid grid-cols-1 xl:grid-cols-3 gap-4 lg:gap-5">
        <div className="xl:col-span-2">
          <RevenueChart />
        </div>

        <div className="bg-paper border border-line">
          <div className="p-5 lg:p-6 border-b border-line flex items-center justify-between">
            <div>
              <div className="text-[10px] uppercase tracking-[0.22em] text-ink-soft font-medium">
                Perlu perhatian
              </div>
              <div className="mt-1 font-display text-[20px] tracking-tight">Inbox studio</div>
            </div>
            <Sparkles className="h-4 w-4 text-brand/70" />
          </div>
          <ul className="divide-y divide-line">
            <AlertRow
              tone="neg"
              title="Stok habis"
              meta="Cleansing Balm Petal Calm"
              cta="Atur stok"
              href="/admin/products"
              count="0"
            />
            <AlertRow
              tone="warn"
              title="Stok menipis"
              meta="CeraMON Barrier Moistfull Gel · 8 unit"
              cta="Restock"
              href="/admin/products"
              count="8"
            />
            <AlertRow
              tone="info"
              title="Pesanan menunggu pembayaran"
              meta="3 pesanan, total Rp 1,2jt"
              cta="Tinjau"
              href="/admin/orders?status=unpaid"
              count="3"
            />
            <AlertRow
              tone="pos"
              title="Diskon ONGR01 aktif"
              meta="248 dari 1.000 kuota terpakai"
              cta="Lihat"
              href="/admin/discounts"
              count="25%"
            />
          </ul>
        </div>
      </div>

      {/* Recent orders + top products */}
      <div className="mt-5 lg:mt-6 grid grid-cols-1 xl:grid-cols-3 gap-4 lg:gap-5">
        <div className="xl:col-span-2 bg-paper border border-line">
          <div className="p-5 lg:p-6 border-b border-line flex items-center justify-between">
            <div>
              <div className="text-[10px] uppercase tracking-[0.22em] text-ink-soft font-medium">
                Terkini
              </div>
              <div className="mt-1 font-display text-[20px] tracking-tight">
                Pesanan terbaru
              </div>
            </div>
            <Link
              href="/admin/orders"
              className="inline-flex min-h-11 items-center text-[12px] text-ink-soft hover:text-ink link-underline"
            >
              Semua pesanan
            </Link>
          </div>
          <div className="relative overflow-x-auto">
            <table className="w-full text-[13px]">
              <thead>
                <tr className="text-left text-[10px] uppercase tracking-[0.18em] text-ink-soft">
                  <th className="font-medium px-5 lg:px-6 py-3">Order</th>
                  <th className="hidden sm:table-cell font-medium px-5 lg:px-6 py-3">Pelanggan</th>
                  <th className="font-medium px-5 lg:px-6 py-3">Status</th>
                  <th className="font-medium px-5 lg:px-6 py-3 text-right">Total</th>
                  <th className="hidden md:table-cell font-medium px-5 lg:px-6 py-3">Waktu</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {recentOrders.map((o) => {
                  const lbl = orderStatusLabel[o.status];
                  return (
                    <tr key={o.id} className="hover:bg-bone/40 transition-colors">
                      <td className="px-5 lg:px-6 py-3">
                        <Link
                          href={`/admin/orders`}
                          className="tap font-medium text-ink hover:text-brand tabular-nums whitespace-nowrap"
                        >
                          {o.number}
                        </Link>
                        <div className="sm:hidden text-[12px] text-ink truncate max-w-[150px] mt-0.5">
                          {o.customer.name}
                        </div>
                        <div className="text-[11px] text-ink-soft mt-0.5">
                          {o.items} item · {o.channel}
                        </div>
                      </td>
                      <td className="hidden sm:table-cell px-5 lg:px-6 py-3">
                        <div className="text-ink truncate max-w-[180px]">
                          {o.customer.name}
                        </div>
                        <div className="text-[11px] text-ink-soft truncate max-w-[200px]">
                          {o.customer.email}
                        </div>
                      </td>
                      <td className="px-5 lg:px-6 py-3">
                        <StatusPill tone={lbl.tone}>{lbl.id}</StatusPill>
                      </td>
                      <td className="px-5 lg:px-6 py-3 text-right tabular-nums whitespace-nowrap">
                        {formatRupiah(o.total)}
                      </td>
                      <td className="hidden md:table-cell px-5 lg:px-6 py-3 text-ink-soft tabular-nums whitespace-nowrap">
                        {o.placedAt}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-paper border border-line">
          <div className="p-5 lg:p-6 border-b border-line flex items-center justify-between">
            <div>
              <div className="text-[10px] uppercase tracking-[0.22em] text-ink-soft font-medium">
                Bulan ini
              </div>
              <div className="mt-1 font-display text-[20px] tracking-tight">
                Produk teratas
              </div>
            </div>
            <Link
              href="/admin/products"
              className="inline-flex min-h-11 items-center text-[12px] text-ink-soft hover:text-ink link-underline"
            >
              Semua
            </Link>
          </div>
          <ul className="divide-y divide-line">
            {topProducts.map((p, i) => (
              <li key={p.id} className="px-5 lg:px-6 py-4 flex items-center gap-4">
                <span className="text-[10px] uppercase tracking-[0.2em] text-ink-soft tabular-nums w-5 shrink-0">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div className="h-12 w-12 shrink-0 bg-bone overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={p.image}
                    alt={p.name}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-[13px] font-medium text-ink truncate">{p.name}</div>
                  <div className="text-[11px] text-ink-soft mt-0.5 tabular-nums">
                    {p.unitsSold} terjual · {formatRupiahShort(p.revenue)}
                  </div>
                </div>
                {p.stockLevel === "low" && <StatusPill tone="warn">Menipis</StatusPill>}
                {p.stockLevel === "out" && <StatusPill tone="neg">Habis</StatusPill>}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Footer hint */}
      <div className="mt-10 pt-6 border-t border-line flex flex-wrap items-center justify-between gap-3 text-[12px] text-ink-soft">
        <span>
          Studio Prettywell · Total pelanggan terdaftar:{" "}
          <span className="text-ink tabular-nums">{customers.length.toLocaleString("id-ID")}</span>
        </span>
        <span className="tabular-nums text-ink-soft">
          Sinkron terakhir · 10 Mei 2026, 14.42 WIB
        </span>
      </div>
    </div>
  );
}

function AlertRow({
  tone,
  title,
  meta,
  cta,
  href,
  count,
}: {
  tone: "neg" | "warn" | "info" | "pos";
  title: string;
  meta: string;
  cta: string;
  href: string;
  count: string;
}) {
  return (
    <li>
      <Link
        href={href}
        className="flex items-center gap-4 px-5 lg:px-6 py-4 hover:bg-bone/40 transition-colors group"
      >
        <span
          className={
            "inline-flex h-9 w-9 items-center justify-center text-[12px] font-medium tabular-nums shrink-0 " +
            (tone === "neg"
              ? "bg-brand-soft text-brand-ink"
              : tone === "warn"
                ? "bg-peach/30 text-ink"
                : tone === "info"
                  ? "bg-brand-tint text-brand"
                  : "bg-sage/25 text-ink")
          }
        >
          {count}
        </span>
        <div className="min-w-0 flex-1">
          <div className="text-[13px] font-medium text-ink">{title}</div>
          <div className="text-[11px] text-ink-soft truncate">{meta}</div>
        </div>
        <span className="text-[11px] text-ink-soft group-hover:text-ink whitespace-nowrap inline-flex items-center gap-1">
          {cta}
          <ArrowUpRight className="h-3 w-3" />
        </span>
      </Link>
    </li>
  );
}
