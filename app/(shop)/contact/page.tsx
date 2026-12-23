import { ContactView } from "@/components/account/contact-view";
import { getHomeContent, getPageContent, getStudioLocation } from "@/lib/site-content";

export const metadata = {
  title: "Kontak",
  description: "Hubungi Prettywell lewat WhatsApp atau email untuk konsultasi kulit, cek pesanan, dan kerja sama.",
};

export default async function ContactPage() {
  const [content, studio, home] = await Promise.all([
    getPageContent("contact"),
    getStudioLocation(),
    getHomeContent(),
  ]);
  // Marketplace links are managed once, in admin → Beranda → Marketplace.
  const shops = home.marketplaces.links.filter((m) => m.href.startsWith("http"));
  return <ContactView content={content} studio={studio} shops={shops} />;
}
