"use client";

import Link from "next/link";
import { useLocale } from "@/lib/locale-provider";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { AuthShell } from "@/components/account/auth-shell";

export function LoginForm() {
  const { t } = useLocale();
  return (
    <AuthShell
      title={t.account.loginTitle}
      subtitle={t.account.loginSubtitle}
      bottom={
        <span>
          {t.account.noAccount}{" "}
          <Link href="/account/register" className="tap text-brand link-underline">
            {t.nav.register}
          </Link>
        </span>
      }
    >
      <form className="space-y-6" onSubmit={(e) => e.preventDefault()}>
        <Field label={t.account.email}>
          <Input type="email" required placeholder="kamu@email.com" />
        </Field>
        <Field
          label={t.account.password}
          right={
            <Link href="/account/login" className="tap text-eyebrow text-ink-soft hover:text-brand">
              {t.account.forgot}
            </Link>
          }
        >
          <Input type="password" required placeholder="••••••••" />
        </Field>
        <Button type="submit" size="lg" className="w-full">
          {t.account.submit}
        </Button>
      </form>
    </AuthShell>
  );
}

function Field({
  label,
  children,
  right,
}: {
  label: string;
  children: React.ReactNode;
  right?: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="flex items-center justify-between mb-1">
        <span className="eyebrow text-ink-soft">{label}</span>
        {right}
      </span>
      {children}
    </label>
  );
}
