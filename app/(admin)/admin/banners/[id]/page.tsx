import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/db";
import { assetUrl } from "@/lib/assets";
import { AdminPageHeader } from "@/components/admin/page-header";
import { BannerEditor } from "@/components/admin/banner-editor";
import { requireAdmin } from "@/lib/admin-guard";

export const dynamic = "force-dynamic";
export const metadata = { title: "Edit banner" };

export default async function EditBannerPage({ params }: { params: { id: string } }) {
  await requireAdmin();
  const b = await prisma.banner.findUnique({ where: { id: decodeURIComponent(params.id) } });
  if (!b) notFound();
  return (
    <div className="max-w-[1100px] mx-auto">
      <Link href="/admin/banners" className="mb-4 inline-flex h-11 items-center gap-1.5 text-sm text-ink-soft hover:text-ink">
        <ArrowLeft className="h-4 w-4" />
        Semua banner
      </Link>
      <AdminPageHeader eyebrow="Banner" title="Edit banner" />
      <BannerEditor
        initial={{
          id: b.id,
          eyebrowId: b.eyebrowId,
          eyebrowEn: b.eyebrowEn,
          titleId: b.titleId,
          titleEn: b.titleEn,
          bodyId: b.bodyId,
          bodyEn: b.bodyEn,
          ctaId: b.ctaId,
          ctaEn: b.ctaEn,
          ctaHref: b.ctaHref,
          image: b.image,
          imageUrl: assetUrl(b.image),
          isActive: b.isActive,
        }}
      />
    </div>
  );
}
