import { DistributorView } from "@/components/account/distributor-view";
import { getPageContent } from "@/lib/site-content";

export const metadata = {
  title: "Mitra seller",
  description: "Daftar jadi mitra seller Prettywell dan jual skincare lokal di kotamu.",
};

export default async function DistributorPage() {
  return <DistributorView content={await getPageContent("distributor")} />;
}
