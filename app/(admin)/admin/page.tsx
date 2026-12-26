import Link from "next/link";
import { ArrowUpRight, Banknote, ShoppingBag, Users, PackageCheck, Sparkles, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AdminPageHeader } from "@/components/admin/page-header";
import { KpiCard } from "@/components/admin/kpi-card";
import { RevenueChart } from "@/components/admin/revenue-chart";
import { StatusPill } from "@/components/admin/status-pill";
import { formatRupiah, formatRupiahShort } from "@/lib/admin-data";
import { orderStatus, wib } from "@/lib/admin-orders";
import { getDashboard, isDashboardRange, type Dashboard, type Delta } from "@/lib/admin-dashboard";
import { requireAdmin } from "@/lib/admin-guard";

export const dynamic = "force-dynamic";

/** "+12,5% vs 14H sebelumnya"; when the previous period had nothing, just "Baru". */
const fmtDelta = (d: Delta, range: number) =>
  d
    ? d.pct === null
      ? { value: "Baru", positive: true, hint: "sebelumnya kosong" }
      : {
          value: `${d.up ? "+" : "−"}${Math.abs(d.pct).toLocaleString("id-ID", { maximumFractionDigits: 1 })}%`,
          positive: d.up,
          hint: `vs ${range}H sebelumnya`,
        }
    : undefined;

export default async function AdminDashboardPage({ searchParams }: { searchParams: { range?: string } }) {
  await requireAdmin();
  const range = isDashboardRange(searchParams.range) ? (Number(searchParams.range) as Dashboard["range"]) : 14;

  let d: Dashboard;
  try {
    d = await getDashboard(range);
  } catch (err) {
    console.error("[dashboard] load failed", err);
    return (
      <div className="max-w-[1280px] mx-auto">
        <AdminPageHeader eyebrow="Studio · Beranda" title="Ringkasan toko" />
        <p className="border border-line bg-paper p-6 text-sm text-ink-muted">
          Data penjualan tidak bisa dimuat sekarang. Coba muat ulang sebentar lagi.
        </p>
      </div>
    );
  }

  const alerts = buildAlerts(d);

  return (
    <div className="max-w-[1280px] mx-auto">
      <AdminPageHeader
        eyebrow="Studio · Beranda"
        title="Ringkasan toko"
        description={`Penjualan ${range} hari terakhir dari pesanan yang sudah dibayar dan pesanan COD, plus hal yang perlu ditindaklanjuti.`}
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
              <Link href="/admin/products/new">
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
          label={`Pendapatan ${range}H`}
          value={formatRupiahShort(d.revenue)}
          delta={fmtDelta(d.deltas.revenue, range)}
          icon={Banknote}
          spark={d.series.map((p) => p.revenue)}
        />
        <KpiCard
          label={`Pesanan ${range}H`}
          value={d.orders.toLocaleString("id-ID")}
          delta={fmtDelta(d.deltas.orders, range)}
          icon={ShoppingBag}
          spark={d.series.map((p) => p.orders)}
        />
        <KpiCard
          label="Rata-rata pesanan"
          value={d.orders ? formatRupiahShort(d.aov) : "–"}
          delta={fmtDelta(d.deltas.aov, range)}
          icon={PackageCheck}
        />
        <KpiCard
          label={`Pelanggan baru ${range}H`}
          value={d.newCustomers.toLocaleString("id-ID")}
          delta={fmtDelta(d.deltas.newCustomers, range)}
          icon={Users}
        />
      </div>

      {/* Chart + actionable side panel */}
      <div className="mt-5 lg:mt-6 grid grid-cols-1 xl:grid-cols-3 gap-4 lg:gap-5">
        <div className="xl:col-span-2">
          <RevenueChart data={d.series} range={range} />
        </div>

        <div className="bg-paper border border-line">
          <div className="p-5 lg:p-6 border-b border-line flex items-center justify-between">
            <div>
              <div className="text-[10px] uppercase tracking-[0.22em] text-ink-soft font-medium">Perlu perhatian</div>
              <div className="mt-1 font-display text-[20px] tracking-tight">Inbox studio</div>
            </div>
            <Sparkles className="h-4 w-4 text-brand/70" />
          </div>
          {alerts.length ? (
            <ul className="divide-y divide-line">
              {alerts.map((a) => (
                <AlertRow key={a.title} {...a} />
              ))}
            </ul>
          ) : (
            <p className="px-5 lg:px-6 py-8 text-[13px] text-ink-soft">
              Semua beres. Tidak ada pesanan yang perlu dikirim, stok aman, dan tidak ada lamaran baru.
            </p>
          )}
        </div>
      </div>

      {/* Recent orders + top products */}
      <div className="mt-5 lg:mt-6 grid grid-cols-1 xl:grid-cols-3 gap-4 lg:gap-5">
        <div className="xl:col-span-2 bg-paper border border-line">
          <div className="p-5 lg:p-6 border-b border-line flex items-center justify-between">
            <div>
              <div className="text-[10px] uppercase tracking-[0.22em] text-ink-soft font-medium">Terkini</div>
              <div className="mt-1 font-display text-[20px] tracking-tight">Pesanan terbaru</div>
            </div>
            <Link
              href="/admin/orders"
              className="inline-flex min-h-11 items-center text-[12px] text-ink-soft hover:text-ink link-underline"
            >
              Semua pesanan
            </Link>
          </div>
          {d.recent.length ? (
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
                  {d.recent.map((o) => {
                    const st = orderStatus(o);
                    const qty = d.recentItemCounts[o.id] ?? 0;
                    return (
                      <tr key={o.id} className="hover:bg-bone/40 transition-colors">
                        <td className="px-5 lg:px-6 py-3">
                          <Link
                            href={`/admin/orders/${o.number}`}
                            className="tap font-medium text-ink hover:text-brand tabular-nums whitespace-nowrap"
                          >
                            {o.number}
                          </Link>
                          <div className="sm:hidden text-[12px] text-ink truncate max-w-[150px] mt-0.5">{o.name}</div>
                          <div className="text-[11px] text-ink-soft mt-0.5">
                            {qty} item · {o.paymentMethod === "COD" ? "COD" : "Online"}
                          </div>
                        </td>
                        <td className="hidden sm:table-cell px-5 lg:px-6 py-3">
                          <div className="text-ink truncate max-w-[180px]">{o.name}</div>
                          <div className="text-[11px] text-ink-soft truncate max-w-[200px]">{o.email}</div>
                        </td>
                        <td className="px-5 lg:px-6 py-3">
                          <StatusPill tone={st.tone}>{st.label}</StatusPill>
                        </td>
                        <td className="px-5 lg:px-6 py-3 text-right tabular-nums whitespace-nowrap">{formatRupiah(o.total)}</td>
                        <td className="hidden md:table-cell px-5 lg:px-6 py-3 text-ink-soft tabular-nums whitespace-nowrap">
                          {wib(o.createdAt)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="px-5 lg:px-6 py-8 text-[13px] text-ink-soft">Belum ada pesanan masuk.</p>
          )}
        </div>

        <div className="bg-paper border border-line">
          <div className="p-5 lg:p-6 border-b border-line flex items-center justify-between">
            <div>
              <div className="text-[10px] uppercase tracking-[0.22em] text-ink-soft font-medium">{range} hari terakhir</div>
              <div className="mt-1 font-display text-[20px] tracking-tight">Produk teratas</div>
            </div>
            <Link
              href="/admin/products"
              className="inline-flex min-h-11 items-center text-[12px] text-ink-soft hover:text-ink link-underline"
            >
              Semua
            </Link>
          </div>
          {d.top.length ? (
            <ul className="divide-y divide-line">
              {d.top.map((p, i) => (
                <li key={p.key} className="px-5 lg:px-6 py-4 flex items-center gap-4">
                  <span className="text-[10px] uppercase tracking-[0.2em] text-ink-soft tabular-nums w-5 shrink-0">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div className="h-12 w-12 shrink-0 bg-bone overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.image} alt="" className="h-full w-full object-cover" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-[13px] font-medium text-ink truncate">{p.name}</div>
                    <div className="text-[11px] text-ink-soft mt-0.5 tabular-nums">
                      {p.units.toLocaleString("id-ID")} terjual · {formatRupiahShort(p.revenue)}
                    </div>
                  </div>
                  {p.stockLevel === "low" && <StatusPill tone="warn">Menipis</StatusPill>}
                  {p.stockLevel === "out" && <StatusPill tone="neg">Habis</StatusPill>}
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-5 lg:px-6 py-8 text-[13px] text-ink-soft">Belum ada produk terjual di periode ini.</p>
          )}
        </div>
      </div>

      {/* Footer hint */}
      <div className="mt-10 pt-6 border-t border-line flex flex-wrap items-center justify-between gap-3 text-[12px] text-ink-soft">
        <span>
          Total pelanggan yang pernah belanja:{" "}
          <span className="text-ink tabular-nums">{d.totalCustomers.toLocaleString("id-ID")}</span>
        </span>
        <span className="tabular-nums text-ink-soft">Data per {wib(d.generatedAt)} WIB</span>
      </div>
    </div>
  );
}

type Alert = { tone: "neg" | "warn" | "info" | "pos"; title: string; meta: string; cta: string; href: string; count: string };

function buildAlerts(d: Dashboard): Alert[] {
  const a = d.alerts;
  const out: Alert[] = [];
  if (a.toShip) {
    out.push({ tone: "warn", title: "Perlu dikemas & dikirim", meta: `${a.toShip} pesanan sudah dibayar atau COD`, cta: "Proses", href: "/admin/orders?status=ship", count: String(a.toShip) });
  }
  if (a.outOfStock.length) {
    const more = a.outOfStock.length > 1 ? ` dan ${a.outOfStock.length - 1} lainnya` : "";
    out.push({ tone: "neg", title: "Stok habis", meta: `${a.outOfStock[0].name}${more}`, cta: "Atur stok", href: "/admin/products", count: String(a.outOfStock.length) });
  }
  if (a.lowStock.length) {
    const first = a.lowStock[0];
    const more = a.lowStock.length > 1 ? ` dan ${a.lowStock.length - 1} lainnya` : "";
    out.push({ tone: "warn", title: "Stok menipis", meta: `${first.name} · ${first.stock} unit${more}`, cta: "Restock", href: "/admin/products", count: String(a.lowStock.length) });
  }
  if (a.unpaid.count) {
    out.push({ tone: "info", title: "Menunggu pembayaran", meta: `${a.unpaid.count} pesanan, total ${formatRupiahShort(a.unpaid.total)}`, cta: "Tinjau", href: "/admin/orders?status=unpaid", count: String(a.unpaid.count) });
  }
  if (a.newApplications) {
    out.push({ tone: "info", title: "Lamaran baru", meta: "Mitra seller dan karier yang belum dibalas", cta: "Buka", href: "/admin/sellers", count: String(a.newApplications) });
  }
  for (const p of a.promos) {
    const pct = p.limit ? Math.round((p.used / p.limit) * 100) : null;
    out.push({
      tone: "pos",
      title: `Diskon ${p.code} aktif`,
      meta: p.limit ? `${p.used.toLocaleString("id-ID")} dari ${p.limit.toLocaleString("id-ID")} kuota terpakai` : `${p.used.toLocaleString("id-ID")} kali dipakai · tanpa batas kuota`,
      cta: "Lihat",
      href: "/admin/discounts",
      count: pct === null ? String(p.used) : `${pct}%`,
    });
  }
  return out;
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
