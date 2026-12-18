"use client";

import Link from "next/link";
import { useFormState } from "react-dom";
import { useLocale } from "@/lib/locale-provider";
import { Input } from "@/components/ui/input";
import { AuthShell } from "@/components/account/auth-shell";
import { AuthField, FormMessage, SubmitButton, invalid } from "@/components/account/form-bits";
import { registerCustomer, type AccountState } from "@/app/(shop)/account/actions";

export function RegisterForm({ firstOrderPct }: { firstOrderPct: number }) {
  const { t, locale } = useLocale();
  const id = locale === "id";
  const [state, action] = useFormState<AccountState, FormData>(registerCustomer, null);
  const errors = state && !state.ok ? state.errors ?? {} : {};

  return (
    <AuthShell
      title={t.account.registerTitle}
      subtitle={
        firstOrderPct > 0
          ? id
            ? `Gratis. Langsung jadi member Teman dan dapat diskon ${firstOrderPct}% di pembelian pertama.`
            : `Free. You start as a Teman member with ${firstOrderPct}% off your first order.`
          : id
            ? "Gratis. Setiap pembelian dihitung untuk naik ke tingkat member berikutnya."
            : "Free. Every purchase counts toward your next member tier."
      }
      bottom={
        <span>
          {t.account.haveAccount}{" "}
          <Link href="/account/login" className="tap text-brand link-underline">
            {t.nav.login}
          </Link>
        </span>
      }
    >
      <form action={action} noValidate className="space-y-6">
        {state && !state.ok && <FormMessage ok={false}>{state.message}</FormMessage>}
        <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
          <label>
            Website <input name="website" tabIndex={-1} autoComplete="off" />
          </label>
        </div>
        <AuthField id="name" label={t.account.name} error={errors.name}>
          <Input id="name" name="name" autoComplete="name" required maxLength={80} {...invalid("name", errors.name)} />
        </AuthField>
        <AuthField id="email" label={t.account.email} error={errors.email}>
          <Input id="email" name="email" type="email" autoComplete="email" required {...invalid("email", errors.email)} />
        </AuthField>
        <AuthField id="phone" label={t.account.phone} error={errors.phone} hint={id ? "Untuk kabar pesanan lewat WhatsApp." : "For order updates on WhatsApp."}>
          <Input id="phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="0812 3456 7890" required {...invalid("phone", errors.phone)} />
        </AuthField>
        <AuthField id="password" label={t.account.password} error={errors.password} hint={id ? "Minimal 8 karakter." : "At least 8 characters."}>
          <Input id="password" name="password" type="password" autoComplete="new-password" required minLength={8} {...invalid("password", errors.password)} />
        </AuthField>
        <label className="flex cursor-pointer items-start gap-3">
          <input type="hidden" name="locale" value={locale} />
          <input type="checkbox" name="newsletter" className="mt-0.5 h-4 w-4 shrink-0 accent-brand" />
          <span className="text-sm leading-snug text-ink-muted">
            {id ? "Kirim tips skincare dan promo ke emailku, sebulan sekali." : "Send me skincare tips and promos by email, once a month."}
            <span className="mt-0.5 block text-xs text-ink-soft">
              {id ? "Bisa berhenti kapan saja dari link di setiap email." : "Unsubscribe any time from the link in every email."}
            </span>
          </span>
        </label>
        <SubmitButton label={id ? "Buat akun" : "Create account"} pendingLabel={id ? "Membuat akun…" : "Creating…"} />
        <p className="text-xs leading-relaxed text-ink-soft">
          {id
            ? "Pesanan lama dengan email yang sama ikut tercatat setelah emailmu dikonfirmasi."
            : "Past orders with the same email are added once your email is confirmed."}
        </p>
      </form>
    </AuthShell>
  );
}
