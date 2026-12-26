import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/page-header";
import { ProductEditor } from "@/components/admin/product-editor";
import { editorOptions, getProductDraft } from "@/lib/admin-products";
import { requireAdmin } from "@/lib/admin-guard";

export const dynamic = "force-dynamic";
export const metadata = { title: "Edit produk" };

export default async function EditProductPage({ params }: { params: { id: string } }) {
  await requireAdmin();
  const [draft, { categories, concerns }] = await Promise.all([
    getProductDraft(decodeURIComponent(params.id)),
    editorOptions(),
  ]);
  if (!draft) notFound();

  return (
    <div className="max-w-[1100px] mx-auto">
      <Link
        href="/admin/products"
        className="mb-4 inline-flex h-11 items-center gap-1.5 text-sm text-ink-soft hover:text-ink"
      >
        <ArrowLeft className="h-4 w-4" />
        Semua produk
      </Link>
      <AdminPageHeader
        eyebrow={`Produk · ${draft.id}`}
        title={draft.name}
        actions={
          draft.isPublished ? (
            <Link
              href={`/products/${draft.slug}`}
              target="_blank"
              className="inline-flex h-11 items-center gap-1.5 border border-line px-4 text-sm text-ink-soft hover:bg-bone hover:text-ink"
            >
              Lihat di toko
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          ) : undefined
        }
      />
      <ProductEditor initial={draft} categories={categories} concerns={concerns} />
    </div>
  );
}
