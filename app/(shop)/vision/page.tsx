import { VisionView } from "@/components/account/vision-view";
import { listProducts } from "@/lib/catalog";
import { fromPrice } from "@/lib/variants";
import { getPageContent } from "@/lib/site-content";

export const metadata = {
  title: "Visi & Misi",
  description: "Visi dan misi Prettywell: skincare yang jujur, efektif, dan terjangkau untuk kulit remaja Indonesia.",
};

export default async function VisionPage() {
  // The "sensibly priced" promise quotes the real entry price, so it never goes stale.
  let minPrice: number | null = null;
  try {
    const products = await listProducts();
    if (products.length) minPrice = Math.min(...products.map((p) => fromPrice(p).price));
  } catch (err) {
    console.error("[vision] catalog unavailable", err);
  }
  return <VisionView content={await getPageContent("vision")} minPrice={minPrice} />;
}
