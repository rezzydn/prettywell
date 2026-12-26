import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/page-header";
import { PageEditor } from "@/components/admin/page-editor";
import { PAGES, isPageSlug } from "@/lib/pages";
import { getPageContent, getPagesMeta } from "@/lib/site-content";
import { requireAdmin } from "@/lib/admin-guard";

export const dynamic = "force-dynamic";

export function generateMetadata({ params }: { params: { slug: string } }) {
  return { title: isPageSlug(params.slug) ? PAGES[params.slug].schema.name : "Halaman" };
}

export default async function AdminPageEdit({ params }: { params: { slug: string } }) {
  await requireAdmin();
  if (!isPageSlug(params.slug)) notFound();
  const slug = params.slug;
  const [content, meta] = await Promise.all([getPageContent(slug), getPagesMeta()]);
  const { schema } = PAGES[slug];

  return (
    <div className="max-w-[1280px] mx-auto">
      <Link
        href="/admin/pages"
        className="mb-2 inline-flex h-11 items-center gap-1 text-[13px] text-ink-soft hover:text-ink"
      >
        <ChevronLeft className="h-3.5 w-3.5" />
        Semua halaman
      </Link>
      <AdminPageHeader
        eyebrow={`Halaman · ${schema.path}`}
        title={schema.name}
        description={`${schema.description} Kolom kosong memakai teks bawaan (terlihat samar di dalam kolom).`}
      />
      <PageEditor slug={slug} initial={content} updatedAt={meta[slug]?.toISOString() ?? null} />
    </div>
  );
}
