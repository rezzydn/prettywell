import { ProductsView } from "@/components/admin/products-view";
import { listCategories, listProducts } from "@/lib/catalog";
import { requireAdmin } from "@/lib/admin-guard";

export const dynamic = "force-dynamic";
export const metadata = { title: "Produk" };

export default async function AdminProductsPage() {
  await requireAdmin();
  const [products, categories] = await Promise.all([listProducts({ includeUnpublished: true }), listCategories(true)]);
  return <ProductsView products={products} categories={categories} />;
}
