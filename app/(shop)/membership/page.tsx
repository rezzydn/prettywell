import { MembershipView } from "@/components/account/membership-view";
import { getPageContent } from "@/lib/site-content";
import { getCurrentCustomer } from "@/lib/customer-auth";

export const metadata = {
  title: "Membership",
  description: "Gabung member Prettywell gratis: diskon pembelian pertama, lalu diskon dan gratis ongkir untuk pelanggan setia.",
};
export const dynamic = "force-dynamic";

export default async function MembershipPage() {
  const [content, me] = await Promise.all([getPageContent("membership"), getCurrentCustomer()]);
  return <MembershipView content={content} member={!!me} />;
}
