import { notFound } from "next/navigation";
import { ProductDetail } from "@/components/products/product-detail";
import { getProductBySlug, getRelatedProducts, listCategories, listConcerns } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: { slug: string } }) {
  const product = await getProductBySlug(params.slug);
  return { title: product?.name ?? "Produk" };
}

export default async function ProductPage({ params }: { params: { slug: string } }) {
  const product = await getProductBySlug(params.slug);
  if (!product) notFound();
  const [related, categories, concerns] = await Promise.all([
    getRelatedProducts(product, 4),
    listCategories(),
    listConcerns(),
  ]);
  return (
    <ProductDetail
      product={product}
      related={related}
      category={categories.find((c) => c.slug === product.category) ?? null}
      concerns={concerns.filter((c) => product.concerns.includes(c.slug))}
    />
  );
}
