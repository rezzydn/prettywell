import { CheckoutView, type CheckoutMember } from "@/components/cart/checkout-view";
import { getCurrentCustomer, getMemberStatus } from "@/lib/customer-auth";

export const metadata = { title: "Checkout", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

/** Local "0812…" form of a stored 62… number, for the phone field. */
const localPhone = (p: string) => (p.startsWith("62") ? `0${p.slice(2)}` : p);

export default async function CheckoutPage() {
  const me = await getCurrentCustomer();
  let member: CheckoutMember | null = null;
  if (me) {
    const status = await getMemberStatus(me).catch(() => null);
    if (status) member = { name: me.name, email: me.email, phone: localPhone(me.phone), perk: status.perk };
  }
  return <CheckoutView member={member} />;
}
