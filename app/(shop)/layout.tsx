import { PromoBar } from "@/components/layout/promo-bar";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { listCategories, listConcerns } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export default async function ShopLayout({ children }: { children: React.ReactNode }) {
  const [categories, concerns] = await Promise.all([listCategories(), listConcerns()]);

  return (
    <>
      <PromoBar />
      <Header categories={categories} concerns={concerns} />
      <main className="min-h-[60vh]">{children}</main>
      <Footer concerns={concerns} />
    </>
  );
}
