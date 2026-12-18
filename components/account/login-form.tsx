"use client";

import Link from "next/link";
import { useFormState } from "react-dom";
import { useLocale } from "@/lib/locale-provider";
import { Input } from "@/components/ui/input";
import { AuthShell } from "@/components/account/auth-shell";
import { AuthField, FormMessage, SubmitButton } from "@/components/account/form-bits";
import { loginCustomer, type AccountState } from "@/app/(shop)/account/actions";

export function LoginForm({ next, notice }: { next: string; notice?: string }) {
  const { t, locale } = useLocale();
  const id = locale === "id";
  const [state, action] = useFormState<AccountState, FormData>(loginCustomer, null);
  const registerHref = next !== "/account" ? `/account/register?next=${encodeURIComponent(next)}` : "/account/register";

  return (
    <AuthShell
      title={t.account.loginTitle}
      subtitle={id ? "Lihat pesananmu, tingkat member, dan benefit yang sedang aktif." : "See your orders, member tier, and the benefits you have now."}
      bottom={
        <span>
          {t.account.noAccount}{" "}
          <Link href={registerHref} className="tap text-brand link-underline">
            {id ? "Daftar gratis" : "Join free"}
          </Link>
        </span>
      }
    >
      <form action={action} className="space-y-6">
        {notice && <FormMessage ok>{notice}</FormMessage>}
        {state && !state.ok && <FormMessage ok={false}>{state.message}</FormMessage>}
        <input type="hidden" name="next" value={next} />
        <AuthField id="email" label={t.account.email}>
          <Input id="email" name="email" type="email" autoComplete="email" required placeholder="kamu@email.com" />
        </AuthField>
        <AuthField
          id="password"
          label={t.account.password}
          right={
            <Link href="/account/forgot" className="tap text-eyebrow text-ink-soft hover:text-brand">
              {t.account.forgot}
            </Link>
          }
        >
          <Input id="password" name="password" type="password" autoComplete="current-password" required placeholder="••••••••" />
        </AuthField>
        <SubmitButton label={id ? "Masuk" : "Sign in"} pendingLabel={id ? "Memeriksa…" : "Checking…"} />
      </form>
    </AuthShell>
  );
}
