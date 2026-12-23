import { Suspense } from "react";
import { Catalog } from "@/components/products/catalog";
import { ProductsHeader } from "@/components/products/products-header";
import { listCategories, listConcerns, listProducts } from "@/lib/catalog";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Produk",
  description: "Semua produk Prettywell: pelembap CeraMON, toner, serum, clay mask, lip sunscreen, dan paket hemat. Harga resmi langsung dari brand.",
};

export default async function ProductsPage() {
  const [products, categories, concerns] = await Promise.all([
    listProducts(),
    listCategories(),
    listConcerns(),
  ]);

  return (
    <>
      <ProductsHeader />
      <Suspense fallback={<div className="container-bleed py-20 text-ink-soft">Loading…</div>}>
        <Catalog products={products} categories={categories} concerns={concerns} />
      </Suspense>
    </>
  );
}
