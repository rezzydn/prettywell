import Link from "next/link";
import { Instagram, MessageCircle, Search } from "lucide-react";
import type { ApplicationStatus, SellerApplication } from "@prisma/client";
import { prisma } from "@/lib/db";
import { AdminPageHeader } from "@/components/admin/page-header";
import { StatusPill } from "@/components/admin/status-pill";
import { ApplicationActions } from "@/components/admin/application-actions";
import { deleteApplication, saveApplicationNote, setApplicationStatus } from "./actions";
import {
  APPLICATION_STATUSES,
  STATUS_LABEL,
  STATUS_TONE,
  formatPhone,
  isApplicationStatus,
} from "@/lib/seller-applications";
import { cn } from "@/lib/utils";
import { requireAdmin } from "@/lib/admin-guard";

export const dynamic = "force-dynamic";
export const metadata = { title: "Mitra Seller" };

const when = (d: Date) =>
  new Intl.DateTimeFormat("id-ID", { timeZone: "Asia/Jakarta", dateStyle: "medium", timeStyle: "short" }).format(d);

function waLink(a: SellerApplication) {
  const first = a.name.split(" ")[0];
  const text =
    a.locale === "en"
      ? `Hi ${first}, this is Prettywell. Thanks for applying to be a Prettywell Mitra Seller.`
      : `Halo kak ${first}, ini dari Prettywell. Terima kasih sudah daftar jadi Mitra Seller Prettywell.`;
  return `https://wa.me/${a.phone}?text=${encodeURIComponent(text)}`;
}

type Load =
  | { ok: true; rows: SellerApplication[]; counts: Record<ApplicationStatus | "all", number> }
  | { ok: false };

async function load(status: ApplicationStatus | null, q: string): Promise<Load> {
  try {
    const search = q
      ? {
          OR: [
            { name: { contains: q, mode: "insensitive" as const } },
            { city: { contains: q, mode: "insensitive" as const } },
            { phone: { contains: q.replace(/\D/g, "") || q } },
            { instagram: { contains: q.replace(/^@/, ""), mode: "insensitive" as const } },
          ],
        }
      : {};
    const [rows, grouped] = await Promise.all([
      prisma.sellerApplication.findMany({
        where: { ...search, ...(status ? { status } : {}) },
        orderBy: { createdAt: "desc" },
        take: 200,
      }),
      prisma.sellerApplication.groupBy({ by: ["status"], _count: { _all: true } }),
    ]);
    const counts = { all: 0, NEW: 0, CONTACTED: 0, APPROVED: 0, REJECTED: 0 };
    for (const g of grouped) {
      counts[g.status] = g._count._all;
      counts.all += g._count._all;
    }
    return { ok: true, rows, counts };
  } catch (err) {
    console.error("[sellers] load failed", err);
    return { ok: false };
  }
}

export default async function AdminSellersPage({
  searchParams,
}: {
  searchParams: { status?: string; q?: string };
}) {
  await requireAdmin();
  const status = isApplicationStatus(searchParams.status) ? searchParams.status : null;
  const q = (searchParams.q ?? "").trim().slice(0, 60);
  const data = await load(status, q);

  const href = (s: ApplicationStatus | null) => {
    const p = new URLSearchParams();
    if (s) p.set("status", s);
    if (q) p.set("q", q);
    const qs = p.toString();
    return `/admin/sellers${qs ? `?${qs}` : ""}`;
  };

  return (
    <div className="max-w-[1100px] mx-auto">
      <AdminPageHeader
        eyebrow="Studio · Tim & mitra"
        title="Mitra Seller"
        description="Aplikasi dari formulir di halaman Mitra Seller. Balas lewat WhatsApp, lalu tandai statusnya supaya tim tahu mana yang sudah ditangani."
      />

      {!data.ok ? (
        <div className="rounded-xl border border-line bg-bone/50 p-6 text-[14px] leading-relaxed">
          <p className="font-medium text-ink">Daftar aplikasi belum bisa dimuat.</p>
          <p className="mt-1 text-ink-soft">
            Kalau fitur ini baru dipasang, tabelnya mungkin belum dibuat. Jalankan{" "}
            <code className="rounded bg-paper px-1.5 py-0.5 text-[13px]">npm run db:migrate</code> lalu muat ulang.
          </p>
        </div>
      ) : (
        <>
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between mb-6">
            <nav aria-label="Saring status" className="flex gap-1 overflow-x-auto scrollbar-hide -mx-1 px-1">
              {[null, ...APPLICATION_STATUSES].map((s) => {
                const active = s === status;
                const n = data.counts[s ?? "all"];
                return (
                  <Link
                    key={s ?? "all"}
                    href={href(s)}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "shrink-0 inline-flex items-center gap-2 rounded-full h-9 px-4 text-[13px] transition-colors",
                      active ? "bg-ink text-paper" : "text-ink-muted hover:bg-bone",
                    )}
                  >
                    {s ? STATUS_LABEL[s] : "Semua"}
                    <span className={cn("tabular-nums text-[12px]", active ? "text-paper/70" : "text-ink-soft")}>{n}</span>
                  </Link>
                );
              })}
            </nav>
            <form action="/admin/sellers" className="relative md:w-72">
              {status && <input type="hidden" name="status" value={status} />}
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft" aria-hidden />
              <input
                name="q"
                defaultValue={q}
                placeholder="Cari nama, kota, nomor"
                aria-label="Cari aplikasi"
                className="h-10 w-full rounded-full border border-line bg-paper pl-9 pr-4 text-[13px] outline-none focus:border-brand"
              />
            </form>
          </div>

          {data.rows.length === 0 ? (
            <div className="rounded-xl border border-dashed border-line py-16 px-6 text-center">
              <p className="text-ink">
                {q
                  ? `Tidak ada aplikasi yang cocok dengan "${q}".`
                  : status
                    ? `Belum ada aplikasi berstatus ${STATUS_LABEL[status].toLowerCase()}.`
                    : "Belum ada aplikasi masuk."}
              </p>
              {!q && !status && (
                <p className="mt-1 text-[13px] text-ink-soft">
                  Aplikasi muncul di sini begitu ada yang mengisi formulir di{" "}
                  <a href="/distributor" target="_blank" rel="noreferrer" className="text-brand link-underline">
                    /distributor
                  </a>
                  .
                </p>
              )}
            </div>
          ) : (
            <ul className="divide-y divide-line border-y border-line">
              {data.rows.map((a) => (
                <li key={a.id} className={cn("py-6 md:py-7", a.status === "REJECTED" && "opacity-70")}>
                  <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_260px] md:gap-8">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        <h2 className="font-display text-[22px] tracking-tight leading-tight">{a.name}</h2>
                        <StatusPill tone={STATUS_TONE[a.status]}>{STATUS_LABEL[a.status]}</StatusPill>
                      </div>
                      <p className="mt-1 text-[13px] text-ink-soft">
                        {a.city} · <time dateTime={a.createdAt.toISOString()}>{when(a.createdAt)}</time>
                        {a.locale === "en" && " · English"}
                      </p>

                      <p className="mt-4 max-w-[65ch] whitespace-pre-line text-[14px] leading-relaxed text-ink">{a.message}</p>

                      <div className="mt-4 flex flex-wrap items-center gap-2">
                        <a
                          href={waLink(a)}
                          target="_blank"
                          rel="noreferrer noopener"
                          className="inline-flex h-9 items-center gap-2 rounded-full bg-brand px-4 text-[13px] text-paper transition-colors hover:bg-brand-ink"
                        >
                          <MessageCircle className="h-4 w-4" aria-hidden />
                          {formatPhone(a.phone)}
                        </a>
                        {a.instagram && (
                          <a
                            href={`https://instagram.com/${a.instagram}`}
                            target="_blank"
                            rel="noreferrer noopener"
                            className="inline-flex h-9 items-center gap-2 rounded-full border border-line px-4 text-[13px] text-ink transition-colors hover:border-ink/40"
                          >
                            <Instagram className="h-4 w-4" aria-hidden />@{a.instagram}
                          </a>
                        )}
                      </div>
                    </div>

                    <ApplicationActions
                      name={a.name}
                      status={a.status}
                      note={a.note}
                      actions={{
                        setStatus: setApplicationStatus.bind(null, a.id),
                        saveNote: saveApplicationNote.bind(null, a.id),
                        remove: deleteApplication.bind(null, a.id),
                      }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
          {data.rows.length === 200 && (
            <p className="mt-4 text-[13px] text-ink-soft">Menampilkan 200 aplikasi terbaru. Pakai pencarian untuk yang lebih lama.</p>
          )}
        </>
      )}
    </div>
  );
}
