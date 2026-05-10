import { Hero } from "@/components/home/hero";
import { Benefits } from "@/components/home/benefits";
import { CategoriesShowcase } from "@/components/home/categories";
import { ConcernsSection } from "@/components/home/concerns";
import { FeatureBanner } from "@/components/home/feature-banner";
import { Bundles } from "@/components/home/bundles";
import { Services } from "@/components/home/services";
import { Marketplaces } from "@/components/home/marketplaces";
import { Newsletter } from "@/components/home/newsletter";

export default function HomePage() {
  return (
    <>
      <Hero />
      <Benefits />
      <CategoriesShowcase />
      <ConcernsSection />
      <FeatureBanner />
      <Bundles />
      <Services />
      <Marketplaces />
      <Newsletter />
    </>
  );
}
