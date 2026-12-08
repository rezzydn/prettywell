"use client";

import Link from "next/link";
import { useLocale } from "@/lib/locale-provider";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { AuthShell } from "@/components/account/auth-shell";

export function RegisterForm() {
  const { t } = useLocale();
  return (
    <AuthShell
      title={t.account.registerTitle}
      subtitle={t.account.registerSubtitle}
      bottom={
        <span>
          {t.account.haveAccount}{" "}
          <Link href="/account/login" className="tap text-brand link-underline">
            {t.nav.login}
          </Link>
        </span>
      }
    >
      <form className="space-y-6" onSubmit={(e) => e.preventDefault()}>
        <Field label={t.account.name}>
          <Input required />
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label={t.account.email}>
            <Input type="email" required />
          </Field>
          <Field label={t.account.phone}>
            <Input type="tel" required />
          </Field>
        </div>
        <Field label={t.account.password}>
          <Input type="password" required />
        </Field>
        <Button type="submit" size="lg" className="w-full">
          {t.account.submit}
        </Button>
      </form>
    </AuthShell>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="block mb-1 eyebrow text-ink-soft">{label}</span>
      {children}
    </label>
  );
}
