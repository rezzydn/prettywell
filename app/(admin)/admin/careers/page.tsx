import Link from "next/link";
import { ArrowUpRight, Plus } from "lucide-react";
import { prisma } from "@/lib/db";
import { AdminPageHeader } from "@/components/admin/page-header";
import { StatusPill } from "@/components/admin/status-pill";
import { JOB_TYPE_LABEL } from "@/lib/careers";
import { cn } from "@/lib/utils";
import { setJobOpen } from "./actions";
import { requireAdmin } from "@/lib/admin-guard";

export const dynamic = "force-dynamic";
export const metadata = { title: "Karier" };

async function load() {
  try {
    const [jobs, newByJob, totals, openApps] = await Promise.all([
      prisma.job.findMany({ orderBy: [{ isOpen: "desc" }, { sortOrder: "asc" }, { createdAt: "desc" }] }),
      prisma.jobApplication.groupBy({ by: ["jobId"], where: { status: "NEW" }, _count: { _all: true } }),
      prisma.jobApplication.groupBy({ by: ["jobId"], _count: { _all: true } }),
      prisma.jobApplication.count({ where: { status: "NEW" } }),
    ]);
    const count = (rows: typeof totals, id: string | null) => rows.find((r) => r.jobId === id)?._count._all ?? 0;
    return { ok: true as const, jobs, count, newByJob, totals, openApps };
  } catch (err) {
    console.error("[careers] admin load failed", err);
    return { ok: false as const };
  }
}

export default async function AdminCareersPage() {
  await requireAdmin();
  const data = await load();

  return (
    <div className="max-w-[1100px] mx-auto">
      <AdminPageHeader
        eyebrow="Studio · Tim & mitra"
        title="Karier"
        description="Lowongan yang tampil di /careers dan lamaran yang masuk. Teks pembuka halamannya diatur di Halaman → Karier."
        actions={
          data.ok && (
            <>
              <Link
                href="/admin/careers/applications"
                className="inline-flex h-9 items-center gap-2 rounded-full border border-line px-4 text-[13px] text-ink transition-colors hover:bg-bone"
              >
                Lamaran
                {data.openApps > 0 && (
                  <span className="rounded-full bg-peach/50 px-1.5 text-[11px] font-medium tabular-nums">{data.openApps} baru</span>
                )}
              </Link>
              <Link
                href="/admin/careers/new"
                className="inline-flex h-9 items-center gap-1.5 rounded-full bg-brand px-4 text-[13px] text-paper transition-colors hover:bg-brand-ink"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden />
                Buat lowongan
              </Link>
            </>
          )
        }
      />

      {!data.ok ? (
        <div className="rounded-xl border border-line bg-bone/50 p-6 text-[14px] leading-relaxed">
          <p className="font-medium text-ink">Data karier belum bisa dimuat.</p>
          <p className="mt-1 text-ink-soft">
            Kalau fitur ini baru dipasang, tabelnya mungkin belum dibuat. Jalankan{" "}
            <code className="rounded bg-paper px-1.5 py-0.5 text-[13px]">npm run db:migrate</code> lalu muat ulang.
          </p>
        </div>
      ) : data.jobs.length === 0 ? (
        <div className="rounded-xl border border-dashed border-line px-6 py-16 text-center">
          <p className="text-ink">Belum ada lowongan.</p>
          <p className="mt-1 text-[13px] text-ink-soft">
            Halaman /careers tetap tampil dan menerima lamaran umum.{" "}
            <Link href="/admin/careers/new" className="text-brand link-underline">
              Buat lowongan pertama
            </Link>
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-line border-y border-line">
          {data.jobs.map((j) => {
            const total = data.count(data.totals, j.id);
            const fresh = data.count(data.newByJob, j.id);
            return (
              <li key={j.id} className={cn("grid gap-4 py-5 md:grid-cols-[minmax(0,1fr)_auto] md:items-center", !j.isOpen && "opacity-70")}>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <Link href={`/admin/careers/${j.id}`} className="font-display text-[22px] tracking-tight hover:text-brand">
                      {j.titleId}
                    </Link>
                    <StatusPill tone={j.isOpen ? "pos" : "neutral"}>{j.isOpen ? "Dibuka" : "Ditutup"}</StatusPill>
                  </div>
                  <p className="mt-1 text-[13px] text-ink-soft">
                    {j.department} · {j.location} · {JOB_TYPE_LABEL[j.type].id}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px]">
                  <Link href={`/admin/careers/applications?job=${j.id}`} className="text-ink hover:text-brand tabular-nums">
                    {total} lamaran
                    {fresh > 0 && <span className="ml-1.5 rounded-full bg-peach/50 px-1.5 text-[11px] font-medium">{fresh} baru</span>}
                  </Link>
                  <form action={setJobOpen.bind(null, j.id, !j.isOpen)}>
                    <button type="submit" className="text-ink-soft link-underline hover:text-ink">
                      {j.isOpen ? "Tutup" : "Buka lagi"}
                    </button>
                  </form>
                  <Link href={`/admin/careers/${j.id}`} className="text-ink-soft link-underline hover:text-ink">
                    Edit
                  </Link>
                  {j.isOpen && (
                    <a href={`/careers/${j.slug}`} target="_blank" rel="noreferrer" aria-label={`Lihat ${j.titleId}`} className="text-ink-soft hover:text-ink">
                      <ArrowUpRight className="h-4 w-4" />
                    </a>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
