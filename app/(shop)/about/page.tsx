import { AboutView } from "@/components/account/about-view";
import { getPageContent } from "@/lib/site-content";

export const metadata = {
  title: "Cerita kami",
  description: "Cerita di balik Prettywell, skincare lokal yang diracik di Kediri dengan formula jujur dan harga masuk akal.",
};

export default async function AboutPage() {
  return <AboutView content={await getPageContent("about")} />;
}
