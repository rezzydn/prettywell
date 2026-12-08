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

  // Real figures for the header: published products only, review-weighted rating.
  const reviewCount = products.reduce((n, p) => n + p.reviewCount, 0);
  const stats = {
    count: products.length,
    minPrice: Math.min(...products.map((p) => p.price)),
    maxPrice: Math.max(...products.map((p) => p.price)),
    reviewCount,
    rating: reviewCount
      ? products.reduce((n, p) => n + p.rating * p.reviewCount, 0) / reviewCount
      : 0,
  };

  return (
    <>
      <ProductsHeader stats={stats} />
      <Suspense fallback={<div className="container-bleed py-20 text-ink-soft">Loading…</div>}>
        <Catalog products={products} categories={categories} concerns={concerns} />
      </Suspense>
    </>
  );
}
