"use client";

import Link from "next/link";
import { useFormState } from "react-dom";
import { useLocale } from "@/lib/locale-provider";
import { useSiteContact } from "@/components/common/site-contact";
import { Input } from "@/components/ui/input";
import { AuthShell } from "@/components/account/auth-shell";
import { AuthField, FormMessage, SubmitButton, invalid } from "@/components/account/form-bits";
import { requestPasswordReset, resetPassword, type AccountState } from "@/app/(shop)/account/actions";

const backToLogin = (id: boolean) => (
  <Link href="/account/login" className="tap text-brand link-underline">
    {id ? "Kembali ke halaman masuk" : "Back to sign in"}
  </Link>
);

/** Asks for the email; without an email service the page points to WhatsApp instead. */
export function ForgotForm({ emailReady }: { emailReady: boolean }) {
  const { locale } = useLocale();
  const { whatsapp: WA_HELP } = useSiteContact();
  const id = locale === "id";
  const [state, action] = useFormState<AccountState, FormData>(requestPasswordReset, null);
  const wa = `https://wa.me/${WA_HELP}?text=${encodeURIComponent(
    id ? "Halo Prettywell, saya lupa password akun. Email saya: " : "Hi Prettywell, I forgot my account password. My email: ",
  )}`;
  const noEmail = !emailReady || (state && !state.ok && state.message === "NO_EMAIL");

  return (
    <AuthShell
      title={id ? "Lupa password" : "Forgot password"}
      subtitle={
        noEmail
          ? id
            ? "Kirim pesan ke kami lewat WhatsApp. Kami kirimkan link untuk membuat password baru."
            : "Message us on WhatsApp and we'll send you a link to set a new password."
          : id
            ? "Masukkan email akunmu. Kami kirim link untuk membuat password baru."
            : "Enter your account email and we'll send a link to set a new password."
      }
      bottom={backToLogin(id)}
    >
      {noEmail ? (
        <a
          href={wa}
          target="_blank"
          rel="noreferrer"
          className="inline-flex h-12 w-full items-center justify-center rounded-full bg-brand px-6 text-sm font-medium text-paper transition-colors hover:bg-brand-ink"
        >
          {id ? "Chat WhatsApp" : "Chat on WhatsApp"}
        </a>
      ) : state?.ok ? (
        <FormMessage ok>{state.message}</FormMessage>
      ) : (
        <form action={action} className="space-y-6">
          {state && !state.ok && <FormMessage ok={false}>{state.message}</FormMessage>}
          <AuthField id="email" label="Email">
            <Input id="email" name="email" type="email" autoComplete="email" required placeholder="kamu@email.com" />
          </AuthField>
          <SubmitButton label={id ? "Kirim link" : "Send link"} pendingLabel={id ? "Mengirim…" : "Sending…"} />
        </form>
      )}
    </AuthShell>
  );
}

/** New password from a one-time link (emailed, or made by admin and sent on WhatsApp). */
export function ResetForm({ token, valid, email }: { token: string; valid: boolean; email?: string }) {
  const { locale } = useLocale();
  const id = locale === "id";
  const [state, action] = useFormState<AccountState, FormData>(resetPassword, null);
  const errors = state && !state.ok ? state.errors ?? {} : {};
  const dead = !valid || !!errors.token;

  return (
    <AuthShell
      title={id ? "Buat password baru" : "Set a new password"}
      subtitle={
        dead
          ? id
            ? "Link ini sudah dipakai atau kedaluwarsa."
            : "This link has been used or has expired."
          : id
            ? `Untuk akun ${email ?? ""}. Setelah disimpan, kamu langsung masuk.`
            : `For ${email ?? "your account"}. You'll be signed in once it's saved.`
      }
      bottom={backToLogin(id)}
    >
      {dead ? (
        <Link
          href="/account/forgot"
          className="inline-flex h-12 w-full items-center justify-center rounded-full bg-brand px-6 text-sm font-medium text-paper hover:bg-brand-ink"
        >
          {id ? "Minta link baru" : "Get a new link"}
        </Link>
      ) : (
        <form action={action} className="space-y-6">
          <input type="hidden" name="token" value={token} />
          <AuthField id="password" label={id ? "Password baru" : "New password"} error={errors.password} hint={id ? "Minimal 8 karakter." : "At least 8 characters."}>
            <Input id="password" name="password" type="password" autoComplete="new-password" required minLength={8} {...invalid("password", errors.password)} />
          </AuthField>
          <SubmitButton label={id ? "Simpan & masuk" : "Save & sign in"} pendingLabel={id ? "Menyimpan…" : "Saving…"} />
        </form>
      )}
    </AuthShell>
  );
}
