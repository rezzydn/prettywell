import { StoresView } from "@/components/account/stores-view";
import { getPageContent } from "@/lib/site-content";

export const metadata = { title: "Temukan kami" };

export default async function StoresPage() {
  return <StoresView content={await getPageContent("stores")} />;
}
