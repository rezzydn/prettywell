import { Suspense } from "react";
import { Catalog } from "@/components/products/catalog";
import { ProductsHeader } from "@/components/products/products-header";
import { listCategories, listConcerns, listProducts } from "@/lib/catalog";

export const dynamic = "force-dynamic";
export const metadata = { title: "Produk" };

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
