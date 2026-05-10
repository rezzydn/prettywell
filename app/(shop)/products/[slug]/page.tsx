import { notFound } from "next/navigation";
import { getProduct, getRelated, products } from "@/lib/data";
import { ProductDetail } from "@/components/products/product-detail";

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }) {
  const p = getProduct(params.slug);
  return { title: p?.name ?? "Produk" };
}

export default function ProductPage({ params }: { params: { slug: string } }) {
  const product = getProduct(params.slug);
  if (!product) notFound();
  const related = getRelated(product, 4);
  return <ProductDetail product={product} related={related} />;
}
