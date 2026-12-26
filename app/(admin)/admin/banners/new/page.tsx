import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/page-header";
import { BannerEditor } from "@/components/admin/banner-editor";
import { requireAdmin } from "@/lib/admin-guard";

export const metadata = { title: "Banner baru" };

export default async function NewBannerPage() {
  await requireAdmin();
  return (
    <div className="max-w-[1100px] mx-auto">
      <Link href="/admin/banners" className="mb-4 inline-flex h-11 items-center gap-1.5 text-sm text-ink-soft hover:text-ink">
        <ArrowLeft className="h-4 w-4" />
        Semua banner
      </Link>
      <AdminPageHeader eyebrow="Banner" title="Banner baru" />
      <BannerEditor
        initial={{
          id: "",
          eyebrowId: "",
          eyebrowEn: "",
          titleId: "",
          titleEn: "",
          bodyId: "",
          bodyEn: "",
          ctaId: "Lihat produk",
          ctaEn: "Shop now",
          ctaHref: "/products",
          image: "",
          imageUrl: null,
          isActive: true,
        }}
      />
    </div>
  );
}
