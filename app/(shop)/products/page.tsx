import { Suspense } from "react";
import { Catalog } from "@/components/products/catalog";
import { ProductsHeader } from "@/components/products/products-header";

export const metadata = { title: "Produk" };

export default function ProductsPage() {
  return (
    <>
      <ProductsHeader />
      <Suspense fallback={<div className="container-bleed py-20 text-ink-soft">Loading…</div>}>
        <Catalog />
      </Suspense>
    </>
  );
}
