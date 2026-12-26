import Link from "next/link";
import { ArrowUpRight, ChevronRight } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/page-header";
import { PAGES, PAGE_SLUGS } from "@/lib/pages";
import { getPagesMeta } from "@/lib/site-content";
import { requireAdmin } from "@/lib/admin-guard";

export const dynamic = "force-dynamic";
export const metadata = { title: "Halaman" };

export default async function AdminPagesIndex() {
  await requireAdmin();
  const meta = await getPagesMeta();

  return (
    <div className="max-w-[1080px] mx-auto">
      <AdminPageHeader
        eyebrow="Studio · Konten"
        title="Halaman"
        description="Ubah teks, gambar, dan daftar di halaman-halaman menu. Yang tidak diubah tetap memakai teks bawaan."
      />

      <ul className="divide-y divide-line border-y border-line">
        {PAGE_SLUGS.map((slug) => {
          const { schema } = PAGES[slug];
          const at = meta[slug];
          return (
            <li key={slug} className="group relative flex flex-wrap items-center gap-x-6 gap-y-2 py-5">
              <div className="min-w-0 flex-1">
                <Link
                  href={`/admin/pages/${slug}`}
                  className="font-display text-2xl tracking-tight after:absolute after:inset-0 group-hover:text-brand"
                >
                  {schema.name}
                </Link>
                <p className="mt-1 text-[13px] text-ink-soft">{schema.description}</p>
              </div>
              <span className="font-mono text-[12px] text-ink-soft">{schema.path}</span>
              <span className="w-44 text-[13px] text-ink-muted">
                {at
                  ? `Diubah ${at.toLocaleString("id-ID", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}`
                  : "Teks bawaan"}
              </span>
              <a
                href={schema.path}
                target="_blank"
                rel="noreferrer"
                aria-label={`Buka ${schema.name} di tab baru`}
                className="relative z-10 inline-flex h-11 w-11 items-center justify-center text-ink-soft hover:text-ink"
              >
                <ArrowUpRight className="h-4 w-4" />
              </a>
              <ChevronRight className="h-4 w-4 text-ink-soft group-hover:text-brand" aria-hidden />
            </li>
          );
        })}
      </ul>
    </div>
  );
}
