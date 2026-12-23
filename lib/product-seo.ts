import type { Product } from "@/lib/data";
import { SITE_NAME, absoluteUrl, siteOrigin } from "@/lib/seo";

/** Short plain-text description for search results: the short blurb, else the start of the long one. */
export function productDescription(p: Product) {
  const text = (p.shortDesc.id || p.description.id).replace(/\s+/g, " ").trim();
  return text.length > 160 ? `${text.slice(0, 157).trimEnd()}…` : text;
}

const sellable = (stock: number | null) => stock === null || stock > 0;

/**
 * schema.org Product for Google: name, photos, brand, price and stock.
 * Ratings are left out on purpose: ours come from Shopee, and Google's rules forbid
 * marking up reviews collected on other sites.
 */
export function productJsonLd(p: Product) {
  const url = `${siteOrigin()}/products/${p.slug}`;
  const prices = p.variants.length ? p.variants.map((v) => v.price ?? p.price) : [p.price];
  const inStock = p.variants.length ? p.variants.some((v) => sellable(v.stock)) : sellable(p.stock);
  const availability = inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock";
  const low = Math.min(...prices);
  const high = Math.max(...prices);

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    url,
    sku: p.id,
    description: productDescription(p),
    image: p.images.map(absoluteUrl),
    brand: { "@type": "Brand", name: SITE_NAME },
    offers:
      low === high
        ? { "@type": "Offer", url, price: low, priceCurrency: "IDR", availability, itemCondition: "https://schema.org/NewCondition" }
        : { "@type": "AggregateOffer", url, lowPrice: low, highPrice: high, offerCount: prices.length, priceCurrency: "IDR", availability },
  };
}
