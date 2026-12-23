import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductDetail } from "@/components/products/product-detail";
import { JsonLd } from "@/components/common/json-ld";
import { getProductBySlug, getRelatedProducts, listCategories, listConcerns } from "@/lib/catalog";
import { productDescription, productJsonLd } from "@/lib/product-seo";
import { SHARE_IMAGE, SITE_NAME, absoluteUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const product = await getProductBySlug(params.slug);
  if (!product) return { title: "Produk" };
  const description = productDescription(product);
  const image = product.images[0] ? { url: absoluteUrl(product.images[0]), alt: product.name } : SHARE_IMAGE;
  return {
    title: product.name,
    description,
    alternates: { canonical: `/products/${product.slug}` },
    // Link previews show the product photo instead of the generic brand card.
    openGraph: { type: "website", siteName: SITE_NAME, locale: "id_ID", url: `/products/${product.slug}`, title: `${product.name} · ${SITE_NAME}`, description, images: [image] },
    twitter: { card: "summary_large_image", images: [image.url] },
  };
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
    <>
      <JsonLd data={productJsonLd(product)} />
      <ProductDetail
        product={product}
        related={related}
        category={categories.find((c) => c.slug === product.category) ?? null}
        concerns={concerns.filter((c) => product.concerns.includes(c.slug))}
      />
    </>
  );
}
