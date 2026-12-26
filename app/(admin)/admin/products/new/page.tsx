import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/page-header";
import { ProductEditor } from "@/components/admin/product-editor";
import { EMPTY_DRAFT, editorOptions } from "@/lib/admin-products";
import { requireAdmin } from "@/lib/admin-guard";

export const dynamic = "force-dynamic";
export const metadata = { title: "Produk baru" };

export default async function NewProductPage() {
  await requireAdmin();
  const { categories, concerns } = await editorOptions();
  return (
    <div className="max-w-[1100px] mx-auto">
      <BackLink />
      <AdminPageHeader
        eyebrow="Produk"
        title="Produk baru"
        description="Produk baru disimpan sebagai draft sampai Anda menyalakan “Tayang di toko”."
      />
      <ProductEditor initial={EMPTY_DRAFT} categories={categories} concerns={concerns} />
    </div>
  );
}

function BackLink() {
  return (
    <Link
      href="/admin/products"
      className="mb-4 inline-flex h-11 items-center gap-1.5 text-sm text-ink-soft hover:text-ink"
    >
      <ArrowLeft className="h-4 w-4" />
      Semua produk
    </Link>
  );
}
