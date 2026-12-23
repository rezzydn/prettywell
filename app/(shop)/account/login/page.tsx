import { redirect } from "next/navigation";
import { LoginForm } from "@/components/account/login-form";
import { getCurrentCustomer } from "@/lib/customer-auth";

export const metadata = { title: "Masuk", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

/** Same-site path only; anything else lands on the account page. */
const safeNext = (raw?: string) => (raw && /^\/(?!\/)[^\s\\]*$/.test(raw) && !raw.startsWith("/admin") ? raw : "/account");

export default async function LoginPage({ searchParams }: { searchParams: { next?: string } }) {
  const next = safeNext(searchParams.next);
  if (await getCurrentCustomer()) redirect(next);
  return <LoginForm next={next} />;
}
