import Link from "next/link";
import { ChevronLeft, ChevronRight, Download, Search } from "lucide-react";
import type { PaymentMethod, Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { formatIDR, cn } from "@/lib/utils";
import { courierName } from "@/lib/couriers";
import { AdminPageHeader } from "@/components/admin/page-header";
import { StatusPill } from "@/components/admin/status-pill";
import { requireAdmin } from "@/lib/admin-guard";
import {
  METHOD_LABEL,
  ORDER_TABS,
  TAB_WHERE,
  isOrderTab,
  orderStatus,
  paidWith,
  searchWhere,
  wib,
  type OrderTab,
} from "@/lib/admin-orders";

export const dynamic = "force-dynamic";
export const metadata = { title: "Pesanan" };

const PER_PAGE = 25;
const METHODS = Object.keys(METHOD_LABEL) as PaymentMethod[];

type Params = { status?: string; method?: string; q?: string; page?: string };

export default async function AdminOrdersPage({ searchParams }: { searchParams: Params }) {
  await requireAdmin();
  const tab: OrderTab = isOrderTab(searchParams.status) ? searchParams.status : "all";
  const method = METHODS.find((m) => m === searchParams.method) ?? null;
  const q = (searchParams.q ?? "").trim().slice(0, 60);
  const page = Math.max(1, Number.parseInt(searchParams.page ?? "1", 10) || 1);

  // Tab counts follow the method filter and search, so the numbers match what a click shows.
  const base: Prisma.OrderWhereInput = { AND: [searchWhere(q), method ? { paymentMethod: method } : {}] };
  const where: Prisma.OrderWhereInput = { AND: [base, TAB_WHERE[tab]] };

  const [orders, total, counts, revenue] = await Promise.all([
    prisma.order.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PER_PAGE,
      take: PER_PAGE,
      include: { items: { select: { name: true, variantName: true, qty: true }, orderBy: { id: "asc" } } },
    }),
    prisma.order.count({ where }),
    Promise.all(ORDER_TABS.map((t) => prisma.order.count({ where: { AND: [base, TAB_WHERE[t.key]] } }))),
    prisma.order.aggregate({ where: { AND: [where, { status: "PAID" }] }, _sum: { total: true } }),
  ]);
  const pages = Math.max(1, Math.ceil(total / PER_PAGE));
  const paidSum = revenue._sum.total ?? 0;

  const href = (next: Partial<{ status: OrderTab; method: PaymentMethod | null; q: string; page: number }>) => {
    const p = new URLSearchParams();
    const s = next.status ?? tab;
    const m = next.method === undefined ? method : next.method;
    const query = next.q ?? q;
    const pg = next.page ?? 1;
    if (s !== "all") p.set("status", s);
    if (m) p.set("method", m);
    if (query) p.set("q", query);
    if (pg > 1) p.set("page", String(pg));
    const qs = p.toString();
    return qs ? `?${qs}` : "";
  };
  const exportHref = `/admin/orders/export${href({})}`;

  return (
    <div className="max-w-[1280px] mx-auto">
      <AdminPageHeader
        eyebrow="Studio · Commerce"
        title="Pesanan"
        description="Pesanan dari checkout website. Pembayaran diperbarui otomatis oleh Xendit; buka pesanan untuk mengemas dan mengisi resi."
        actions={
          <a
            href={exportHref}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line px-4 text-[13px] text-ink-muted transition-colors hover:bg-bone hover:text-ink"
          >
            <Download className="h-3.5 w-3.5" aria-hidden />
            Ekspor CSV
          </a>
        }
      />

      <div className="bg-paper border border-line">
        <nav aria-label="Saring status" className="overflow-x-auto scrollbar-hide border-b border-line">
          <div className="flex min-w-max">
            {ORDER_TABS.map((t, i) => {
              const active = t.key === tab;
              return (
                <Link
                  key={t.key}
                  href={`/admin/orders${href({ status: t.key })}`}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative inline-flex h-12 items-center gap-2 px-5 text-[13px] transition-colors",
                    active ? "text-ink" : "text-ink-soft hover:text-ink",
                  )}
                >
                  {t.label}
                  <span
                    className={cn(
                      "inline-flex h-[18px] min-w-[20px] items-center justify-center rounded-full px-1.5 text-[10px] font-medium tabular-nums",
                      active ? "bg-ink text-paper" : t.key === "ship" && counts[i] ? "bg-peach/40 text-ink" : "bg-bone text-ink-soft",
                    )}
                  >
                    {counts[i]}
                  </span>
                  {active && <span className="absolute inset-x-0 -bottom-px h-[2px] bg-ink" />}
                </Link>
              );
            })}
          </div>
        </nav>

        <div className="flex flex-wrap items-center gap-3 border-b border-line px-5 py-3">
          <form action="/admin/orders" className="relative min-w-[220px] max-w-md flex-1">
            {tab !== "all" && <input type="hidden" name="status" value={tab} />}
            {method && <input type="hidden" name="method" value={method} />}
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-soft" aria-hidden />
            <input
              type="search"
              name="q"
              defaultValue={q}
              placeholder="Cari nomor, nama, email, telepon"
              aria-label="Cari pesanan"
              className="h-9 w-full rounded-full border border-line bg-paper pl-9 pr-3 text-[13px] transition-colors focus:border-ink/30 focus:outline-none"
            />
          </form>

          <div className="flex flex-wrap items-center gap-1" role="group" aria-label="Metode pembayaran">
            {[null, ...METHODS].map((m) => {
              const active = m === method;
              return (
                <Link
                  key={m ?? "all"}
                  href={`/admin/orders${href({ method: m })}`}
                  aria-current={active ? "true" : undefined}
                  className={cn(
                    "inline-flex h-8 items-center rounded-full px-3 text-[12px] transition-colors",
                    active ? "bg-ink text-paper" : "text-ink-soft hover:bg-bone hover:text-ink",
                  )}
                >
                  {m ? METHOD_LABEL[m] : "Semua metode"}
                </Link>
              );
            })}
          </div>

          {q && (
            <Link href={`/admin/orders${href({ q: "" })}`} className="text-[12px] text-ink-soft link-underline hover:text-ink">
              Hapus pencarian
            </Link>
          )}
        </div>

        {orders.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <div className="font-display text-[18px] text-ink mb-1">
              {q || method || tab !== "all" ? "Tidak ada pesanan yang cocok" : "Belum ada pesanan"}
            </div>
            <p className="text-[13px] text-ink-soft">
              {q || method || tab !== "all"
                ? "Coba tab lain atau ubah pencarian."
                : "Pesanan muncul di sini begitu ada yang checkout di website."}
            </p>
          </div>
        ) : (
          <>
            {/* Phones: stacked rows */}
            <ul className="divide-y divide-line md:hidden">
              {orders.map((o) => {
                const s = orderStatus(o);
                const qty = o.items.reduce((n, i) => n + i.qty, 0);
                return (
                  <li key={o.id}>
                    <Link href={`/admin/orders/${o.number}`} className="block px-4 py-4 transition-colors active:bg-bone/60">
                      <div className="flex items-start justify-between gap-3">
                        <span className="font-medium tabular-nums">{o.number}</span>
                        <span className="font-medium tabular-nums whitespace-nowrap">{formatIDR(o.total)}</span>
                      </div>
                      <div className="mt-0.5 truncate text-[13px] text-ink">{o.name}</div>
                      <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-ink-soft">
                        <StatusPill tone={s.tone}>{s.label}</StatusPill>
                        <span>{paidWith(o)}</span>
                        <span aria-hidden>·</span>
                        <span>{qty} item</span>
                        <span aria-hidden>·</span>
                        <span className="tabular-nums">{wib(o.createdAt)}</span>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>

            <div className="relative hidden overflow-x-auto md:block">
              <table className="w-full text-[13px]">
                <thead>
                  <tr className="border-b border-line text-left text-[10px] uppercase tracking-[0.18em] text-ink-soft">
                    <th className="px-5 py-3 font-medium">Pesanan</th>
                    <th className="px-5 py-3 font-medium">Pelanggan</th>
                    <th className="px-5 py-3 font-medium">Produk</th>
                    <th className="px-5 py-3 font-medium">Pembayaran</th>
                    <th className="px-5 py-3 font-medium">Status</th>
                    <th className="px-5 py-3 text-right font-medium">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {orders.map((o) => {
                    const s = orderStatus(o);
                    const first = o.items[0];
                    const more = o.items.length - 1;
                    return (
                      <tr key={o.id} className="group relative transition-colors hover:bg-bone/40">
                        <td className="px-5 py-3.5">
                          {/* The number's link covers the whole row. */}
                          <Link
                            href={`/admin/orders/${o.number}`}
                            className="font-medium tabular-nums whitespace-nowrap text-ink after:absolute after:inset-0 group-hover:text-brand"
                          >
                            {o.number}
                          </Link>
                          <div className="mt-0.5 text-[11px] text-ink-soft tabular-nums whitespace-nowrap">{wib(o.createdAt)}</div>
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="max-w-[200px] truncate text-ink">{o.name}</div>
                          <div className="max-w-[220px] truncate text-[11px] text-ink-soft">
                            {o.city} · {o.phone}
                          </div>
                        </td>
                        <td className="px-5 py-3.5">
                          {first ? (
                            <>
                              <div className="max-w-[240px] truncate text-ink">
                                {first.qty > 1 && <span className="tabular-nums">{first.qty}× </span>}
                                {first.name}
                              </div>
                              <div className="max-w-[240px] truncate text-[11px] text-ink-soft">
                                {[first.variantName, more > 0 ? `+${more} produk lain` : null].filter(Boolean).join(" · ") || " "}
                              </div>
                            </>
                          ) : (
                            <span className="text-ink-soft">-</span>
                          )}
                        </td>
                        <td className="px-5 py-3.5 text-[12px] text-ink-muted whitespace-nowrap">{paidWith(o)}</td>
                        <td className="px-5 py-3.5">
                          <StatusPill tone={s.tone}>{s.label}</StatusPill>
                          {o.trackingNumber && (o.fulfillment === "SHIPPED" || o.fulfillment === "DELIVERED") && (
                            <div className="mt-1 text-[11px] text-ink-soft whitespace-nowrap">
                              {courierName(o.courier)} · <span className="font-mono">{o.trackingNumber}</span>
                            </div>
                          )}
                        </td>
                        <td className="px-5 py-3.5 text-right tabular-nums whitespace-nowrap">
                          {formatIDR(o.total)}
                          {o.discount > 0 && (
                            <div className="text-[11px] text-ink-soft">{o.promoCode ?? "Diskon"} −{formatIDR(o.discount)}</div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-5 py-3 text-[12px] text-ink-soft">
          <span>
            <span className="text-ink tabular-nums">{total}</span> pesanan
            {paidSum > 0 && (
              <>
                {" "}
                · lunas <span className="text-ink tabular-nums">{formatIDR(paidSum)}</span>
              </>
            )}
          </span>
          {pages > 1 && (
            <div className="inline-flex items-center gap-1">
              <PageLink href={page > 1 ? `/admin/orders${href({ page: page - 1 })}` : null} label="Halaman sebelumnya">
                <ChevronLeft className="h-4 w-4" />
              </PageLink>
              <span className="px-2 tabular-nums">
                {page} / {pages}
              </span>
              <PageLink href={page < pages ? `/admin/orders${href({ page: page + 1 })}` : null} label="Halaman berikutnya">
                <ChevronRight className="h-4 w-4" />
              </PageLink>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function PageLink({ href, label, children }: { href: string | null; label: string; children: React.ReactNode }) {
  const cls = "inline-flex h-9 w-9 items-center justify-center rounded-full border border-line";
  return href ? (
    <Link href={href} aria-label={label} className={cn(cls, "transition-colors hover:bg-bone hover:text-ink")}>
      {children}
    </Link>
  ) : (
    <span aria-hidden className={cn(cls, "opacity-40")}>
      {children}
    </span>
  );
}
