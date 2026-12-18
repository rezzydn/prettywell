import { PromoBar } from "@/components/layout/promo-bar";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { listCategories, listConcerns } from "@/lib/catalog";
import { getCurrentCustomer } from "@/lib/customer-auth";
import { getPromoBar, getSiteContact, getSocialLinks } from "@/lib/site-content";
import { SiteContactProvider } from "@/components/common/site-contact";

export const dynamic = "force-dynamic";

export default async function ShopLayout({ children }: { children: React.ReactNode }) {
  const [categories, concerns, me, promo, socials, contact] = await Promise.all([
    listCategories(),
    listConcerns(),
    getCurrentCustomer(),
    getPromoBar(),
    getSocialLinks(),
    getSiteContact(),
  ]);

  return (
    <SiteContactProvider value={contact}>
      {promo.enabled && promo.messages.length > 0 && (
        <div className="print:hidden">
          <PromoBar messages={promo.messages} />
        </div>
      )}
      <Header categories={categories} concerns={concerns} member={me ? me.name.split(" ")[0] : null} />
      <main className="min-h-[60vh]">{children}</main>
      <Footer concerns={concerns} socials={socials} />
    </SiteContactProvider>
  );
}
