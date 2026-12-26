import Link from "next/link";
import { ArrowLeft, FileText, Link2, Mail, MessageCircle, Search } from "lucide-react";
import type { ApplicationStatus, JobApplication, Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { AdminPageHeader } from "@/components/admin/page-header";
import { StatusPill } from "@/components/admin/status-pill";
import { ApplicationActions } from "@/components/admin/application-actions";
import { CvPreview } from "@/components/admin/cv-preview";
import {
  APPLICATION_STATUSES,
  STATUS_LABEL,
  STATUS_TONE,
  formatPhone,
  isApplicationStatus,
} from "@/lib/seller-applications";
import { cn } from "@/lib/utils";
import { deleteJobApplication, saveJobApplicationNote, setJobApplicationStatus } from "../actions";
import { requireAdmin } from "@/lib/admin-guard";

export const dynamic = "force-dynamic";
export const metadata = { title: "Lamaran" };

const when = (d: Date) =>
  new Intl.DateTimeFormat("id-ID", { timeZone: "Asia/Jakarta", dateStyle: "medium", timeStyle: "short" }).format(d);

const host = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
};

function waLink(a: JobApplication) {
  const first = a.name.split(" ")[0];
  const text =
    a.locale === "en"
      ? `Hi ${first}, this is Prettywell about your application for ${a.jobTitle}.`
      : `Halo ${first}, ini dari Prettywell soal lamaranmu untuk posisi ${a.jobTitle}.`;
  return `https://wa.me/${a.phone}?text=${encodeURIComponent(text)}`;
}

type Params = { status?: string; job?: string; q?: string };

export default async function JobApplicationsPage({ searchParams }: { searchParams: Params }) {
  await requireAdmin();
  const status = isApplicationStatus(searchParams.status) ? searchParams.status : null;
  const job = searchParams.job ?? null; // a job id, "open" for open applications, or null for all
  const q = (searchParams.q ?? "").trim().slice(0, 60);

  const base: Prisma.JobApplicationWhereInput = {
    AND: [
      job === "open" ? { jobId: null } : job ? { jobId: job } : {},
      q
        ? {
            OR: [
              { name: { contains: q, mode: "insensitive" } },
              { email: { contains: q, mode: "insensitive" } },
              { city: { contains: q, mode: "insensitive" } },
              { jobTitle: { contains: q, mode: "insensitive" } },
              ...(q.replace(/\D/g, "").length >= 4 ? [{ phone: { contains: q.replace(/\D/g, "").replace(/^0/, "") } }] : []),
            ],
          }
        : {},
    ],
  };

  let data:
    | { ok: true; rows: JobApplication[]; counts: Record<ApplicationStatus | "all", number>; jobs: { id: string; titleId: string }[] }
    | { ok: false };
  try {
    const [rows, grouped, jobs] = await Promise.all([
      prisma.jobApplication.findMany({ where: { AND: [base, status ? { status } : {}] }, orderBy: { createdAt: "desc" }, take: 200 }),
      prisma.jobApplication.groupBy({ by: ["status"], where: base, _count: { _all: true } }),
      prisma.job.findMany({ select: { id: true, titleId: true }, orderBy: [{ isOpen: "desc" }, { sortOrder: "asc" }] }),
    ]);
    const counts = { all: 0, NEW: 0, CONTACTED: 0, APPROVED: 0, REJECTED: 0 };
    for (const g of grouped) {
      counts[g.status] = g._count._all;
      counts.all += g._count._all;
    }
    data = { ok: true, rows, counts, jobs };
  } catch (err) {
    console.error("[careers] applications load failed", err);
    data = { ok: false };
  }

  const href = (next: Partial<{ status: ApplicationStatus | null; job: string | null }>) => {
    const p = new URLSearchParams();
    const s = next.status === undefined ? status : next.status;
    const j = next.job === undefined ? job : next.job;
    if (s) p.set("status", s);
    if (j) p.set("job", j);
    if (q) p.set("q", q);
    const qs = p.toString();
    return `/admin/careers/applications${qs ? `?${qs}` : ""}`;
  };

  return (
    <div className="max-w-[1100px] mx-auto">
      <Link href="/admin/careers" className="mb-6 inline-flex items-center gap-1.5 text-[13px] text-ink-soft hover:text-ink">
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
        Lowongan
      </Link>
      <AdminPageHeader
        eyebrow="Studio · Karier"
        title="Lamaran"
        description="Lamaran dari halaman Karier. Buka CV-nya, hubungi lewat WhatsApp atau email, lalu tandai statusnya."
      />

      {!data.ok ? (
        <div className="rounded-xl border border-line bg-bone/50 p-6 text-[14px] leading-relaxed">
          <p className="font-medium text-ink">Lamaran belum bisa dimuat.</p>
          <p className="mt-1 text-ink-soft">
            Kalau fitur ini baru dipasang, jalankan <code className="rounded bg-paper px-1.5 py-0.5 text-[13px]">npm run db:migrate</code> lalu muat ulang.
          </p>
        </div>
      ) : (
        <>
          <div className="mb-6 space-y-3">
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <nav aria-label="Saring status" className="-mx-1 flex gap-1 overflow-x-auto px-1 scrollbar-hide">
                {[null, ...APPLICATION_STATUSES].map((s) => {
                  const active = s === status;
                  return (
                    <Link
                      key={s ?? "all"}
                      href={href({ status: s })}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "inline-flex h-9 shrink-0 items-center gap-2 rounded-full px-4 text-[13px] transition-colors",
                        active ? "bg-ink text-paper" : "text-ink-muted hover:bg-bone",
                      )}
                    >
                      {s ? STATUS_LABEL[s] : "Semua"}
                      <span className={cn("text-[12px] tabular-nums", active ? "text-paper/70" : "text-ink-soft")}>
                        {data.counts[s ?? "all"]}
                      </span>
                    </Link>
                  );
                })}
              </nav>
              <form action="/admin/careers/applications" className="relative md:w-72">
                {status && <input type="hidden" name="status" value={status} />}
                {job && <input type="hidden" name="job" value={job} />}
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft" aria-hidden />
                <input
                  name="q"
                  defaultValue={q}
                  placeholder="Cari nama, email, kota"
                  aria-label="Cari lamaran"
                  className="h-10 w-full rounded-full border border-line bg-paper pl-9 pr-4 text-[13px] outline-none focus:border-brand"
                />
              </form>
            </div>
            <div className="flex flex-wrap items-center gap-1 text-[12px]" role="group" aria-label="Posisi">
              {[
                { id: null, label: "Semua posisi" },
                ...data.jobs.map((j) => ({ id: j.id, label: j.titleId })),
                { id: "open", label: "Lamaran umum" },
              ].map((j) => (
                <Link
                  key={j.id ?? "all"}
                  href={href({ job: j.id })}
                  aria-current={j.id === job ? "true" : undefined}
                  className={cn(
                    "inline-flex h-8 items-center rounded-full px-3 transition-colors",
                    j.id === job ? "bg-brand text-paper" : "text-ink-soft hover:bg-bone hover:text-ink",
                  )}
                >
                  {j.label}
                </Link>
              ))}
            </div>
          </div>

          {data.rows.length === 0 ? (
            <div className="rounded-xl border border-dashed border-line px-6 py-16 text-center">
              <p className="text-ink">{q || status || job ? "Tidak ada lamaran yang cocok." : "Belum ada lamaran masuk."}</p>
              {!q && !status && !job && (
                <p className="mt-1 text-[13px] text-ink-soft">
                  Lamaran muncul di sini begitu ada yang mengisi formulir di{" "}
                  <a href="/careers" target="_blank" rel="noreferrer" className="text-brand link-underline">
                    /careers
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
                      <div className="text-[11px] font-medium uppercase tracking-[0.18em] text-brand">{a.jobTitle}</div>
                      <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
                        <h2 className="font-display text-[22px] leading-tight tracking-tight">{a.name}</h2>
                        <StatusPill tone={STATUS_TONE[a.status]}>{STATUS_LABEL[a.status]}</StatusPill>
                      </div>
                      <p className="mt-1 text-[13px] text-ink-soft">
                        {a.city} · <time dateTime={a.createdAt.toISOString()}>{when(a.createdAt)}</time>
                        {a.locale === "en" && " · English"}
                      </p>

                      <p className="mt-4 max-w-[65ch] whitespace-pre-line text-[14px] leading-relaxed text-ink">{a.message}</p>

                      <div className="mt-4 flex flex-wrap items-center gap-2">
                        {a.cvKey ? (
                          <CvPreview id={a.id} />
                        ) : (
                          a.cvUrl && (
                            <a
                              href={a.cvUrl}
                              target="_blank"
                              rel="noreferrer noopener nofollow"
                              className="inline-flex h-9 items-center gap-2 rounded-full bg-brand px-4 text-[13px] text-paper transition-colors hover:bg-brand-ink"
                            >
                              <FileText className="h-4 w-4" aria-hidden />
                              CV · {host(a.cvUrl)}
                            </a>
                          )
                        )}
                        {a.portfolio && (
                          <a
                            href={a.portfolio}
                            target="_blank"
                            rel="noreferrer noopener nofollow"
                            className="inline-flex h-9 items-center gap-2 rounded-full border border-line px-4 text-[13px] text-ink transition-colors hover:border-ink/40"
                          >
                            <Link2 className="h-4 w-4" aria-hidden />
                            {host(a.portfolio)}
                          </a>
                        )}
                        <a
                          href={waLink(a)}
                          target="_blank"
                          rel="noreferrer noopener"
                          className="inline-flex h-9 items-center gap-2 rounded-full border border-line px-4 text-[13px] text-ink transition-colors hover:border-ink/40"
                        >
                          <MessageCircle className="h-4 w-4" aria-hidden />
                          {formatPhone(a.phone)}
                        </a>
                        <a
                          href={`mailto:${a.email}?subject=${encodeURIComponent(`Lamaran ${a.jobTitle} · Prettywell`)}`}
                          className="inline-flex h-9 items-center gap-2 rounded-full border border-line px-4 text-[13px] text-ink transition-colors hover:border-ink/40"
                        >
                          <Mail className="h-4 w-4" aria-hidden />
                          {a.email}
                        </a>
                      </div>
                    </div>

                    <ApplicationActions
                      name={a.name}
                      status={a.status}
                      note={a.note}
                      actions={{
                        setStatus: setJobApplicationStatus.bind(null, a.id),
                        saveNote: saveJobApplicationNote.bind(null, a.id),
                        remove: deleteJobApplication.bind(null, a.id),
                      }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  );
}
