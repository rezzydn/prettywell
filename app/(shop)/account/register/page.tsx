import { redirect } from "next/navigation";
import { RegisterForm } from "@/components/account/register-form";
import { getCurrentCustomer, getMembershipRules } from "@/lib/customer-auth";

export const metadata = { title: "Daftar", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function RegisterPage() {
  if (await getCurrentCustomer()) redirect("/account");
  const rules = await getMembershipRules();
  return <RegisterForm firstOrderPct={rules.teman.firstOrderPct} />;
}
