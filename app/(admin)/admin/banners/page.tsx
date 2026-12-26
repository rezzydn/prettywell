import { prisma } from "@/lib/db";
import { assetUrl } from "@/lib/assets";
import { BannersView } from "@/components/admin/banners-view";
import { requireAdmin } from "@/lib/admin-guard";

export const dynamic = "force-dynamic";
export const metadata = { title: "Banner" };

export default async function AdminBannersPage() {
  await requireAdmin();
  const rows = await prisma.banner.findMany({ orderBy: [{ sortOrder: "asc" }, { id: "asc" }] });
  return (
    <BannersView
      banners={rows.map((b) => ({
        id: b.id,
        eyebrow: b.eyebrowId,
        title: b.titleId,
        ctaHref: b.ctaHref,
        imageUrl: assetUrl(b.image),
        isActive: b.isActive,
      }))}
    />
  );
}
