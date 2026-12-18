import { AboutView } from "@/components/account/about-view";
import { getPageContent } from "@/lib/site-content";

export const metadata = { title: "Cerita kami" };

export default async function AboutPage() {
  return <AboutView content={await getPageContent("about")} />;
}
