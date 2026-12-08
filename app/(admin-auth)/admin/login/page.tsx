import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { ADMIN_COOKIE, verifySessionToken } from "@/lib/admin-auth";
import { LoginForm } from "./login-form";

export const dynamic = "force-dynamic";
export const metadata = { title: "Masuk · Studio Prettywell", robots: { index: false, follow: false } };

export default async function AdminLoginPage({ searchParams }: { searchParams: { next?: string } }) {
  // Already signed in: straight to the studio.
  if (await verifySessionToken(cookies().get(ADMIN_COOKIE)?.value)) redirect("/admin");
  return <LoginForm next={searchParams.next ?? "/admin"} />;
}
