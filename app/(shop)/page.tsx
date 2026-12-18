import { Fragment } from "react";
import { Hero } from "@/components/home/hero";
import { ConcernFinder } from "@/components/home/concern-finder";
import { Range } from "@/components/home/range";
import { FeatureBanner } from "@/components/home/feature-banner";
import { Bundles } from "@/components/home/bundles";
import { Assurance } from "@/components/home/assurance";
import { Marketplaces } from "@/components/home/marketplaces";
import { Newsletter } from "@/components/home/newsletter";
import type { Product } from "@/lib/data";
import { listBanners, listCategories, listConcerns, listProducts } from "@/lib/catalog";
import { cookies } from "next/headers";
import { getHomeContent, getPromoPopup } from "@/lib/site-content";
import { PromoPopup } from "@/components/home/promo-popup";
import { ADMIN_COOKIE, verifySessionToken } from "@/lib/admin-auth";
import type { SectionKey } from "@/lib/home-content";
import { HomeContentProvider } from "@/components/home/home-content-provider";

export const dynamic = "force-dynamic";

/** Review-weighted average rating and total review count across the published catalog. */
function reviewStats(products: Product[]) {
  const reviewCount = products.reduce((n, p) => n + p.reviewCount, 0);
  const weighted = products.reduce((n, p) => n + p.rating * p.reviewCount, 0);
  return { reviewCount, rating: reviewCount > 0 ? weighted / reviewCount : 0 };
}

export default async function HomePage({ searchParams }: { searchParams: { popup?: string } }) {
  const [products, categories, concerns, banners, content, popup] = await Promise.all([
    listProducts(),
    listCategories(),
    listConcerns(),
    listBanners(),
    getHomeContent(),
    getPromoPopup(),
  ]);
  // Admins can open /?popup=preview to see the pop-up even when it is switched off or already seen.
  const preview = searchParams.popup === "preview" && (await verifySessionToken(cookies().get(ADMIN_COOKIE)?.value));
  const stats = reviewStats(products);

  // Order and visibility are set in admin → Beranda.
  const render: Record<SectionKey, () => React.ReactNode> = {
    finder: () => <ConcernFinder concerns={concerns} products={products} />,
    range: () => <Range categories={categories} products={products} />,
    banner: () => (banners[0] ? <FeatureBanner banner={banners[0]} /> : null),
    bundles: () => <Bundles products={products} />,
    assurance: () => <Assurance />,
    marketplaces: () => <Marketplaces />,
    newsletter: () => <Newsletter />,
  };

  return (
    <HomeContentProvider value={content}>
      <Hero
        rating={stats.rating}
        reviewCount={stats.reviewCount}
        concerns={concerns}
        finderOnPage={content.sections.some((s) => s.key === "finder" && s.visible)}
      />
      {content.sections
        .filter((s) => s.visible)
        .map((s) => (
          <Fragment key={s.key}>{render[s.key]()}</Fragment>
        ))}
      {(popup.enabled || preview) && <PromoPopup popup={popup} preview={preview} />}
    </HomeContentProvider>
  );
}
