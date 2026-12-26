import { prisma } from "@/lib/db";
import { AdminPageHeader } from "@/components/admin/page-header";
import { HomeEditor } from "@/components/admin/home-editor";
import { getHomeContent, getHomeContentMeta } from "@/lib/site-content";
import { requireAdmin } from "@/lib/admin-guard";

export const dynamic = "force-dynamic";
export const metadata = { title: "Beranda" };

export default async function AdminHomepagePage() {
  await requireAdmin();
  const [content, meta, banner] = await Promise.all([
    getHomeContent(),
    getHomeContentMeta(),
    prisma.banner.findFirst({
      where: { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
      select: { titleId: true },
    }),
  ]);

  return (
    <div className="max-w-[1280px] mx-auto">
      <AdminPageHeader
        eyebrow="Studio · Konten"
        title="Beranda"
        description="Ubah teks, gambar hero, dan susunan bagian di halaman utama. Kolom kosong memakai teks bawaan."
      />
      {!meta.ready && (
        <p role="alert" className="mb-6 bg-peach/25 px-4 py-3 text-sm text-ink">
          Tabel konten belum ada di database. Jalankan <code className="font-mono">npm run db:migrate</code>, lalu muat
          ulang halaman ini. Sampai itu, perubahan tidak bisa disimpan.
        </p>
      )}
      <HomeEditor
        initial={content}
        updatedAt={meta.updatedAt?.toISOString() ?? null}
        activeBanner={banner?.titleId.replace(/\s+/g, " ") ?? null}
      />
    </div>
  );
}
