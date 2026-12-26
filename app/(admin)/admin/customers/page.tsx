import Link from "next/link";
import { ChevronLeft, ChevronRight, Download, Search } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/page-header";
import { StatusPill } from "@/components/admin/status-pill";
import { WhatsAppIcon } from "@/components/common/social-icons";
import { MemberActions } from "@/components/admin/member-actions";
import { TIER_LABEL } from "@/lib/membership";
import { formatIDR, cn } from "@/lib/utils";
import { wib, waDigits } from "@/lib/admin-orders";
import { formatPhone } from "@/lib/seller-applications";
import { requireAdmin } from "@/lib/admin-guard";
import {
  CUSTOMER_SORTS,
  CUSTOMER_TABS,
  filterCustomers,
  inTab,
  isCustomerSort,
  isCustomerTab,
  listCustomers,
  type CustomerRow,
  type CustomerSort,
  type CustomerTab,
} from "@/lib/admin-customers";

export const dynamic = "force-dynamic";
export const metadata = { title: "Pelanggan" };

const PER_PAGE = 30;

type Params = { tab?: string; q?: string; sort?: string; page?: string };

export default async function AdminCustomersPage({ searchParams }: { searchParams: Params }) {
  await requireAdmin();
  const tab: CustomerTab = isCustomerTab(searchParams.tab) ? searchParams.tab : "buyers";
  const sort: CustomerSort = isCustomerSort(searchParams.sort) ? searchParams.sort : "recent";
  const q = (searchParams.q ?? "").trim().slice(0, 60);
  const page = Math.max(1, Number.parseInt(searchParams.page ?? "1", 10) || 1);

  let all: CustomerRow[];
  try {
    all = await listCustomers();
  } catch (err) {
    console.error("[customers] load failed", err);
    return (
      <div className="max-w-[1280px] mx-auto">
        <AdminPageHeader eyebrow="Studio · Pelanggan" title="Pelanggan" />
        <p className="border border-line bg-paper p-6 text-sm text-ink-muted">
          Data pelanggan tidak bisa dimuat sekarang. Coba muat ulang sebentar lagi.
        </p>
      </div>
    );
  }

  const buyers = all.filter((c) => c.purchases > 0);
  const repeat = buyers.filter((c) => c.purchases > 1).length;
  const spend = buyers.reduce((s, c) => s + c.spend, 0);
  const counts = Object.fromEntries(CUSTOMER_TABS.map((t) => [t.key, filterCustomers(all, t.key, q, sort).length]));

  const rows = filterCustomers(all, tab, q, sort);
  const pages = Math.max(1, Math.ceil(rows.length / PER_PAGE));
  const shown = rows.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  const href = (next: Partial<{ tab: CustomerTab; q: string; sort: CustomerSort; page: number }>) => {
    const p = new URLSearchParams();
    const t = next.tab ?? tab;
    const s = next.sort ?? sort;
    const query = next.q ?? q;
    const pg = next.page ?? 1;
    if (t !== "buyers") p.set("tab", t);
    if (s !== "recent") p.set("sort", s);
    if (query) p.set("q", query);
    if (pg > 1) p.set("page", String(pg));
    const qs = p.toString();
    return qs ? `?${qs}` : "";
  };

  return (
    <div className="max-w-[1280px] mx-auto">
      <AdminPageHeader
        eyebrow="Studio · Pelanggan"
        title="Pelanggan"
        description="Semua yang pernah checkout atau punya akun member, dikelompokkan per email. Belanja dihitung dari pesanan yang sudah dibayar dan pesanan COD."
        actions={
          <a
            href={`/admin/customers/export${href({ page: 1 })}`}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line px-4 text-[13px] text-ink-muted transition-colors hover:bg-bone hover:text-ink"
          >
            <Download className="h-3.5 w-3.5" aria-hidden />
            Ekspor CSV
          </a>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-line border border-line mb-6">
        <SummaryCell label="Pembeli" value={buyers.length.toLocaleString("id-ID")} />
        <SummaryCell
          label="Belanja lagi"
          value={repeat.toLocaleString("id-ID")}
          note={buyers.length ? `${Math.round((repeat / buyers.length) * 100)}% dari pembeli` : undefined}
        />
        <SummaryCell label="Total belanja" value={formatIDR(spend)} small />
        <SummaryCell label="Rata-rata per pembeli" value={buyers.length ? formatIDR(Math.round(spend / buyers.length)) : "–"} small />
      </div>

      <div className="bg-paper border border-line">
        <nav aria-label="Saring pelanggan" className="overflow-x-auto scrollbar-hide border-b border-line">
          <div className="flex min-w-max">
            {CUSTOMER_TABS.map((t) => {
              const active = t.key === tab;
              return (
                <Link
                  key={t.key}
                  href={`/admin/customers${href({ tab: t.key })}`}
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
                      active ? "bg-ink text-paper" : "bg-bone text-ink-soft",
                    )}
                  >
                    {counts[t.key]}
                  </span>
                  {active && <span className="absolute inset-x-0 -bottom-px h-[2px] bg-ink" />}
                </Link>
              );
            })}
          </div>
        </nav>

        <div className="flex flex-wrap items-center gap-3 border-b border-line px-5 py-3">
          <form action="/admin/customers" className="relative min-w-[220px] max-w-md flex-1">
            {tab !== "buyers" && <input type="hidden" name="tab" value={tab} />}
            {sort !== "recent" && <input type="hidden" name="sort" value={sort} />}
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-soft" aria-hidden />
            <input
              type="search"
              name="q"
              defaultValue={q}
              placeholder="Cari nama, email, telepon, kota"
              aria-label="Cari pelanggan"
              className="h-9 w-full rounded-full border border-line bg-paper pl-9 pr-3 text-[13px] transition-colors focus:border-ink/30 focus:outline-none"
            />
          </form>
          <div className="flex flex-wrap items-center gap-1" role="group" aria-label="Urutkan">
            {CUSTOMER_SORTS.map((s) => {
              const active = s.key === sort;
              return (
                <Link
                  key={s.key}
                  href={`/admin/customers${href({ sort: s.key })}`}
                  aria-current={active ? "true" : undefined}
                  className={cn(
                    "inline-flex h-8 items-center rounded-full px-3 text-[12px] transition-colors",
                    active ? "bg-ink text-paper" : "text-ink-soft hover:bg-bone hover:text-ink",
                  )}
                >
                  {s.label}
                </Link>
              );
            })}
          </div>
          {q && (
            <Link href={`/admin/customers${href({ q: "" })}`} className="text-[12px] text-ink-soft link-underline hover:text-ink">
              Hapus pencarian
            </Link>
          )}
        </div>

        {shown.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <div className="font-display text-[18px] text-ink mb-1">
              {all.length ? "Tidak ada pelanggan yang cocok" : "Belum ada pelanggan"}
            </div>
            <p className="text-[13px] text-ink-soft">
              {all.length ? "Coba tab lain atau ubah pencarian." : "Pelanggan muncul di sini begitu ada yang checkout di website."}
            </p>
          </div>
        ) : (
          <>
            {/* Phones: stacked rows */}
            <ul className="divide-y divide-line md:hidden">
              {shown.map((c) => (
                <li key={c.email} className="px-4 py-4">
                  <div className="flex items-start justify-between gap-3">
                    <Link href={ordersHref(c)} className="min-w-0 font-medium text-ink hover:text-brand">
                      <span className="block truncate">{c.name}</span>
                    </Link>
                    <span className="font-medium tabular-nums whitespace-nowrap">{formatIDR(c.spend)}</span>
                  </div>
                  <div className="mt-0.5 truncate text-[12px] text-ink-soft">{c.email}</div>
                  <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-ink-soft">
                    <Segment c={c} />
                    <span>{c.city}</span>
                    <span aria-hidden>·</span>
                    <span className="tabular-nums">{c.lastOrderAt ? `terakhir ${wib(c.lastOrderAt, false)}` : "belum pernah order"}</span>
                  </div>
                  <Phone c={c} className="mt-2" />
                  {c.account && <MemberActions id={c.account.id} innerCircle={c.account.innerCircle} verified={c.account.verified} email={c.email} />}
                </li>
              ))}
            </ul>

            <div className="relative hidden overflow-x-auto md:block">
              <table className="w-full text-[13px]">
                <thead>
                  <tr className="border-b border-line text-left text-[10px] uppercase tracking-[0.18em] text-ink-soft">
                    <th className="px-5 py-3 font-medium">Pelanggan</th>
                    <th className="px-5 py-3 font-medium">Telepon</th>
                    <th className="px-5 py-3 font-medium">Kota</th>
                    <th className="px-5 py-3 text-right font-medium">Pembelian</th>
                    <th className="px-5 py-3 text-right font-medium">Total belanja</th>
                    <th className="px-5 py-3 font-medium">Order terakhir</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {shown.map((c) => (
                    <tr key={c.email} className="align-top transition-colors hover:bg-bone/40">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <div className="inline-flex h-9 w-9 shrink-0 items-center justify-center bg-brand-tint text-[11px] font-semibold text-brand">
                            {initials(c.name)}
                          </div>
                          <div className="min-w-0">
                            <Link href={ordersHref(c)} className="block max-w-[220px] truncate font-medium text-ink hover:text-brand">
                              {c.name}
                            </Link>
                            <div className="max-w-[220px] truncate text-[11px] text-ink-soft">{c.email}</div>
                          </div>
                        </div>
                        {c.account && <MemberActions id={c.account.id} innerCircle={c.account.innerCircle} verified={c.account.verified} email={c.email} />}
                      </td>
                      <td className="px-5 py-3">
                        <Phone c={c} />
                      </td>
                      <td className="px-5 py-3 text-ink">{c.city || "–"}</td>
                      <td className="px-5 py-3 text-right">
                        <div className="tabular-nums text-ink">{c.purchases}</div>
                        {c.otherOrders > 0 && (
                          <div className="text-[11px] text-ink-soft tabular-nums">+{c.otherOrders} belum bayar/batal</div>
                        )}
                      </td>
                      <td className="px-5 py-3 text-right">
                        <div className="tabular-nums whitespace-nowrap">{formatIDR(c.spend)}</div>
                        <div className="mt-1 flex justify-end">
                          <Segment c={c} />
                        </div>
                      </td>
                      <td className="px-5 py-3 whitespace-nowrap">
                        {c.lastOrderNumber && c.lastOrderAt ? (
                          <>
                            <Link href={`/admin/orders/${c.lastOrderNumber}`} className="tabular-nums text-ink hover:text-brand">
                              {c.lastOrderNumber}
                            </Link>
                            <div className="text-[11px] text-ink-soft tabular-nums">{wib(c.lastOrderAt)}</div>
                          </>
                        ) : (
                          <span className="text-[12px] text-ink-soft">Belum pernah order</span>
                        )}
                        {c.firstPurchaseAt && c.purchases > 1 && (
                          <div className="text-[11px] text-ink-soft tabular-nums">pertama {wib(c.firstPurchaseAt, false)}</div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-5 py-3 text-[12px] text-ink-soft">
          <span>
            Menampilkan <span className="tabular-nums text-ink">{shown.length}</span> dari{" "}
            <span className="tabular-nums">{rows.length}</span> pelanggan
          </span>
          {pages > 1 && (
            <div className="inline-flex items-center gap-1">
              <PageLink href={page > 1 ? `/admin/customers${href({ page: page - 1 })}` : null} label="Sebelumnya">
                <ChevronLeft className="h-4 w-4" />
              </PageLink>
              <span className="px-2 tabular-nums">
                {page} / {pages}
              </span>
              <PageLink href={page < pages ? `/admin/customers${href({ page: page + 1 })}` : null} label="Berikutnya">
                <ChevronRight className="h-4 w-4" />
              </PageLink>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const ordersHref = (c: CustomerRow) => `/admin/orders?q=${encodeURIComponent(c.email)}`;

function Segment({ c }: { c: CustomerRow }) {
  if (c.account) {
    const t = c.account.tier;
    return (
      <span className="inline-flex flex-wrap justify-end gap-1">
        <StatusPill tone={t === "INNER_CIRCLE" ? "neg" : t === "LOYAL" ? "pos" : "info"}>Member {TIER_LABEL[t]}</StatusPill>
        {!c.account.verified && <StatusPill tone="neutral">Email belum dikonfirmasi</StatusPill>}
      </span>
    );
  }
  if (inTab(c, "repeat")) return <StatusPill tone="pos">Belanja {c.purchases}×</StatusPill>;
  if (inTab(c, "buyers")) return <StatusPill tone="info">Pembeli</StatusPill>;
  return <StatusPill tone="neutral">Belum bayar</StatusPill>;
}

function Phone({ c, className }: { c: CustomerRow; className?: string }) {
  const wa = waDigits(c.phone);
  if (!wa) return <span className={cn("text-[12px] tabular-nums text-ink-soft", className)}>{c.phone || "–"}</span>;
  return (
    <a
      href={`https://wa.me/${wa}`}
      target="_blank"
      rel="noreferrer"
      className={cn("inline-flex items-center gap-1.5 whitespace-nowrap text-[12px] tabular-nums text-ink hover:text-brand", className)}
    >
      <WhatsAppIcon className="h-3.5 w-3.5 text-ink-soft" />
      {formatPhone(wa)}
    </a>
  );
}

function PageLink({ href, label, children }: { href: string | null; label: string; children: React.ReactNode }) {
  const cls = "inline-flex h-9 min-w-9 items-center justify-center border border-line px-2.5 transition-colors";
  return href ? (
    <Link href={href} aria-label={label} className={cn(cls, "hover:bg-bone")}>
      {children}
    </Link>
  ) : (
    <span aria-hidden className={cn(cls, "opacity-40")}>
      {children}
    </span>
  );
}

function initials(name: string) {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((s) => s[0])
      .join("")
      .toUpperCase() || "?"
  );
}

function SummaryCell({ label, value, note, small }: { label: string; value: string; note?: string; small?: boolean }) {
  return (
    <div className="bg-paper p-5">
      <div className="text-[10px] uppercase tracking-[0.22em] text-ink-soft font-medium">{label}</div>
      <div className={cn("mt-2 font-display leading-none tracking-tight tabular-nums", small ? "text-[20px]" : "text-[26px]")}>{value}</div>
      {note && <div className="mt-2 text-[11px] text-ink-soft">{note}</div>}
    </div>
  );
}
