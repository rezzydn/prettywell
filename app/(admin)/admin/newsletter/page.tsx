import Link from "next/link";
import { ChevronLeft, ChevronRight, Download, Search } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/page-header";
import { StatusPill } from "@/components/admin/status-pill";
import { SubscriberActions } from "@/components/admin/subscriber-actions";
import { wib } from "@/lib/admin-orders";
import { cn } from "@/lib/utils";
import {
  NEWSLETTER_TABS,
  SOURCE_LABEL,
  isNewsletterTab,
  listSubscribers,
  newsletterSummary,
  newsletterWhere,
  type NewsletterTab,
  type SubscriberRow,
} from "@/lib/newsletter";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/admin-guard";

export const dynamic = "force-dynamic";
export const metadata = { title: "Newsletter" };

const PER_PAGE = 50;

type Params = { tab?: string; q?: string; page?: string };

export default async function AdminNewsletterPage({ searchParams }: { searchParams: Params }) {
  await requireAdmin();
  const tab: NewsletterTab = isNewsletterTab(searchParams.tab) ? searchParams.tab : "active";
  const q = (searchParams.q ?? "").trim().slice(0, 60);
  const page = Math.max(1, Number.parseInt(searchParams.page ?? "1", 10) || 1);

  let summary: Awaited<ReturnType<typeof newsletterSummary>>;
  let counts: Record<NewsletterTab, number>;
  let rows: SubscriberRow[];
  try {
    summary = await newsletterSummary();
    const entries = await Promise.all(
      NEWSLETTER_TABS.map(async (t) => [t.key, await prisma.newsletterSubscriber.count({ where: newsletterWhere(t.key, q) })] as const),
    );
    counts = Object.fromEntries(entries) as Record<NewsletterTab, number>;
    rows = await listSubscribers(newsletterWhere(tab, q), PER_PAGE, (page - 1) * PER_PAGE);
  } catch (err) {
    console.error("[newsletter] load failed", err);
    return (
      <div className="max-w-[1280px] mx-auto">
        <AdminPageHeader eyebrow="Studio · Newsletter" title="Newsletter" />
        <p className="border border-line bg-paper p-6 text-sm text-ink-muted">
          Daftar newsletter tidak bisa dimuat sekarang. Kalau migrasi database belum dijalankan, jalankan dulu lalu muat ulang.
        </p>
      </div>
    );
  }

  const total = counts[tab];
  const pages = Math.max(1, Math.ceil(total / PER_PAGE));

  const href = (next: Partial<{ tab: NewsletterTab; q: string; page: number }>) => {
    const p = new URLSearchParams();
    const t = next.tab ?? tab;
    const query = next.q ?? q;
    const pg = next.page ?? 1;
    if (t !== "active") p.set("tab", t);
    if (query) p.set("q", query);
    if (pg > 1) p.set("page", String(pg));
    const qs = p.toString();
    return qs ? `?${qs}` : "";
  };

  return (
    <div className="max-w-[1280px] mx-auto">
      <AdminPageHeader
        eyebrow="Studio · Newsletter"
        title="Newsletter"
        description="Email yang mendaftar lewat form newsletter di beranda. Ekspor daftar yang masih berlangganan untuk dikirimi email."
        actions={
          <a
            href={`/admin/newsletter/export${href({ page: 1 })}`}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line px-4 text-[13px] text-ink-muted transition-colors hover:bg-bone hover:text-ink"
          >
            <Download className="h-3.5 w-3.5" aria-hidden />
            Ekspor CSV
          </a>
        }
      />

      <div className="grid grid-cols-3 gap-px bg-line border border-line mb-6">
        <SummaryCell label="Berlangganan" value={summary.active.toLocaleString("id-ID")} />
        <SummaryCell label="Baru 30 hari" value={summary.last30.toLocaleString("id-ID")} />
        <SummaryCell
          label="Berhenti"
          value={summary.left.toLocaleString("id-ID")}
          note={summary.all ? `${Math.round((summary.left / summary.all) * 100)}% dari semua pendaftar` : undefined}
        />
      </div>

      <div className="bg-paper border border-line">
        <nav aria-label="Saring pendaftar" className="overflow-x-auto scrollbar-hide border-b border-line">
          <div className="flex min-w-max">
            {NEWSLETTER_TABS.map((t) => {
              const active = t.key === tab;
              return (
                <Link
                  key={t.key}
                  href={`/admin/newsletter${href({ tab: t.key })}`}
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
          <form action="/admin/newsletter" className="relative min-w-[220px] max-w-md flex-1">
            {tab !== "active" && <input type="hidden" name="tab" value={tab} />}
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-soft" aria-hidden />
            <input
              type="search"
              name="q"
              defaultValue={q}
              placeholder="Cari email"
              aria-label="Cari email"
              className="h-9 w-full rounded-full border border-line bg-paper pl-9 pr-3 text-[13px] transition-colors focus:border-ink/30 focus:outline-none"
            />
          </form>
          {q && (
            <Link href={`/admin/newsletter${href({ q: "" })}`} className="text-[12px] text-ink-soft link-underline hover:text-ink">
              Hapus pencarian
            </Link>
          )}
        </div>

        {rows.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <div className="font-display text-[18px] text-ink mb-1">
              {summary.all ? "Tidak ada email yang cocok" : "Belum ada pendaftar"}
            </div>
            <p className="text-[13px] text-ink-soft">
              {summary.all
                ? "Coba tab lain atau ubah pencarian."
                : "Email muncul di sini begitu ada yang mendaftar lewat form newsletter di beranda."}
            </p>
          </div>
        ) : (
          <>
            <ul className="divide-y divide-line md:hidden">
              {rows.map((r) => (
                <li key={r.id} className="px-4 py-4">
                  <div className="truncate font-medium text-ink">{r.email}</div>
                  <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-ink-soft">
                    <Status r={r} />
                    {r.member && <StatusPill tone="info">Member</StatusPill>}
                    <span>{SOURCE_LABEL[r.source] ?? r.source}</span>
                    <span aria-hidden>·</span>
                    <span className="uppercase">{r.locale}</span>
                    <span aria-hidden>·</span>
                    <span className="tabular-nums">{wib(r.subscribedAt, false)}</span>
                  </div>
                  <div className="mt-3">
                    <SubscriberActions id={r.id} email={r.email} active={r.status === "SUBSCRIBED"} />
                  </div>
                </li>
              ))}
            </ul>

            <div className="relative hidden overflow-x-auto md:block">
              <table className="w-full text-[13px]">
                <thead>
                  <tr className="border-b border-line text-left text-[10px] uppercase tracking-[0.18em] text-ink-soft">
                    <th className="px-5 py-3 font-medium">Email</th>
                    <th className="px-5 py-3 font-medium">Status</th>
                    <th className="px-5 py-3 font-medium">Bahasa</th>
                    <th className="px-5 py-3 font-medium">Sumber</th>
                    <th className="px-5 py-3 font-medium">Daftar</th>
                    <th className="px-5 py-3 font-medium">
                      <span className="sr-only">Tindakan</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {rows.map((r) => (
                    <tr key={r.id} className="align-middle transition-colors hover:bg-bone/40">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-2">
                          <span className="max-w-[320px] truncate text-ink">{r.email}</span>
                          {r.member && <StatusPill tone="info">Member</StatusPill>}
                        </div>
                      </td>
                      <td className="px-5 py-3">
                        <Status r={r} />
                      </td>
                      <td className="px-5 py-3 uppercase text-ink-muted">{r.locale}</td>
                      <td className="px-5 py-3 text-ink-muted">{SOURCE_LABEL[r.source] ?? r.source}</td>
                      <td className="px-5 py-3 whitespace-nowrap">
                        <div className="tabular-nums text-ink">{wib(r.subscribedAt)}</div>
                        {r.unsubscribedAt && (
                          <div className="text-[11px] text-ink-soft tabular-nums">berhenti {wib(r.unsubscribedAt, false)}</div>
                        )}
                      </td>
                      <td className="px-5 py-3">
                        <SubscriberActions id={r.id} email={r.email} active={r.status === "SUBSCRIBED"} />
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
            Menampilkan <span className="tabular-nums text-ink">{rows.length}</span> dari{" "}
            <span className="tabular-nums">{total}</span> email
          </span>
          {pages > 1 && (
            <div className="inline-flex items-center gap-1">
              <PageLink href={page > 1 ? `/admin/newsletter${href({ page: page - 1 })}` : null} label="Sebelumnya">
                <ChevronLeft className="h-4 w-4" />
              </PageLink>
              <span className="px-2 tabular-nums">
                {page} / {pages}
              </span>
              <PageLink href={page < pages ? `/admin/newsletter${href({ page: page + 1 })}` : null} label="Berikutnya">
                <ChevronRight className="h-4 w-4" />
              </PageLink>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Status({ r }: { r: SubscriberRow }) {
  return r.status === "SUBSCRIBED" ? <StatusPill tone="pos">Berlangganan</StatusPill> : <StatusPill tone="neutral">Berhenti</StatusPill>;
}

function SummaryCell({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div className="bg-paper p-5">
      <div className="text-[10px] uppercase tracking-[0.22em] text-ink-soft font-medium">{label}</div>
      <div className="mt-2 font-display text-[26px] leading-none tracking-tight tabular-nums">{value}</div>
      {note && <div className="mt-2 text-[11px] text-ink-soft">{note}</div>}
    </div>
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
