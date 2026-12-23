import { ForgotForm } from "@/components/account/password-forms";
import { emailConfigured } from "@/lib/email";

export const metadata = { title: "Lupa password", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default function ForgotPage() {
  return <ForgotForm emailReady={emailConfigured()} />;
}
