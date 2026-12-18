import { ResetForm } from "@/components/account/password-forms";
import { peekCustomerToken } from "@/lib/customer-auth";

export const metadata = { title: "Password baru", robots: { index: false } };
export const dynamic = "force-dynamic";

/** Shows the form only for a live link; the token is used up when the new password is saved. */
export default async function ResetPage({ searchParams }: { searchParams: { token?: string } }) {
  const token = (searchParams.token ?? "").slice(0, 100);
  const t = token ? await peekCustomerToken(token, "RESET_PASSWORD").catch(() => null) : null;
  return <ResetForm token={token} valid={!!t} email={t?.customer.email} />;
}
