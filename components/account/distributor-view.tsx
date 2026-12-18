"use client";

import { useFormState, useFormStatus } from "react-dom";
import { Check } from "lucide-react";
import { useLocale } from "@/lib/locale-provider";
import { PageHeader } from "@/components/products/page-header";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/common/scroll-reveal";
import { pick, type L } from "@/lib/pages/schema";
import type { DistributorContent } from "@/lib/pages/distributor";
import { LIMITS } from "@/lib/seller-applications";
import { submitSellerApplication, type ApplyField, type ApplyState } from "@/app/(shop)/distributor/actions";
import { cn } from "@/lib/utils";

export function DistributorView({ content: p }: { content: DistributorContent }) {
  const { locale } = useLocale();
  const t = (v: L) => pick(v, locale);
  const list = p.benefits.items.map((b) => ({ kicker: t(b.kicker), title: t(b.title), body: t(b.body) }));
  return (
    <>
      <PageHeader
        eyebrow={t(p.header.eyebrow)}
        title={[t(p.header.titleTop), t(p.header.titleBottom)]}
        subtitle={t(p.header.subtitle)}
      />

      <section className="container-bleed py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 border-t border-l border-line mb-16">
          {list.map((b, i) => (
            <Reveal
              key={i}
              delay={i * 0.04}
              className="border-b border-r border-line p-8 lg:p-10"
            >
              <div className="eyebrow text-brand">{b.kicker}</div>
              <div className="mt-3 font-display text-3xl tracking-tight">{b.title}</div>
              <p className="mt-3 text-sm text-ink-muted leading-relaxed">{b.body}</p>
            </Reveal>
          ))}
        </div>

        <div className="grid grid-cols-12 gap-x-6 gap-y-10">
          <Reveal className="col-span-12 lg:col-span-5">
            <h2 className="font-display text-3xl md:text-4xl tracking-tight balance">
              {t(p.apply.title)}
            </h2>
            <p className="mt-4 text-ink-muted leading-relaxed">
              {t(p.apply.body)}
            </p>
          </Reveal>

          <Reveal className="col-span-12 lg:col-span-7 lg:pl-8" delay={0.05}>
            <ApplyForm />
          </Reveal>
        </div>
      </section>
    </>
  );
}

function ApplyForm() {
  const { locale } = useLocale();
  const id = locale === "id";
  const [state, action] = useFormState<ApplyState, FormData>(submitSellerApplication, null);
  const errors = state && !state.ok ? state.errors : {};

  if (state?.ok) {
    return (
      <div role="status" className="rounded-2xl bg-bone/60 p-8 md:p-10">
        <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-brand text-paper">
          <Check className="h-5 w-5" strokeWidth={2} aria-hidden />
        </span>
        <div className="mt-5 font-display text-3xl tracking-tight">
          {id ? "Aplikasimu sudah kami terima" : "We've got your application"}
          {state.name ? `, ${state.name.split(" ")[0]}.` : "."}
        </div>
        <p className="mt-3 max-w-md text-ink-muted leading-relaxed">
          {id
            ? "Tim kami akan membacanya dan menghubungimu lewat WhatsApp di nomor yang kamu tulis."
            : "Our team will read it and reach you on WhatsApp at the number you gave."}
        </p>
      </div>
    );
  }

  return (
    <form action={action} noValidate className="space-y-6">
      <input type="hidden" name="locale" value={locale} />
      {/* Honeypot: hidden from people and screen readers, filled by bots. */}
      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Website <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2">
        <Field name="name" label={id ? "Nama lengkap" : "Full name"} error={errors.name}>
          <Input name="name" autoComplete="name" required maxLength={LIMITS.name} {...errProps("name", errors.name)} />
        </Field>
        <Field name="city" label={id ? "Asal kota" : "City"} error={errors.city}>
          <Input name="city" autoComplete="address-level2" required maxLength={LIMITS.city} {...errProps("city", errors.city)} />
        </Field>
        <Field name="phone" label="WhatsApp" error={errors.phone}>
          <Input
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="0812 3456 7890"
            required
            {...errProps("phone", errors.phone)}
          />
        </Field>
        <Field name="instagram" label={id ? "Instagram (opsional)" : "Instagram (optional)"} error={errors.instagram}>
          <Input name="instagram" placeholder="@..." autoCapitalize="none" {...errProps("instagram", errors.instagram)} />
        </Field>
      </div>
      <Field name="message" label={id ? "Cerita kenapa kamu cocok" : "Tell us why you're a good fit"} error={errors.message}>
        <textarea
          name="message"
          required
          rows={4}
          maxLength={LIMITS.message}
          {...errProps("message", errors.message)}
          className={cn(
            "w-full bg-transparent border-b py-2 text-sm focus:border-brand outline-none transition-colors resize-none",
            errors.message ? "border-brand" : "border-ink/20",
          )}
        />
      </Field>

      {state && !state.ok && state.message && (
        <p role="alert" className="text-sm text-brand">
          {state.message}
        </p>
      )}
      <Submit label={id ? "Kirim aplikasi" : "Submit application"} pendingLabel={id ? "Mengirim…" : "Sending…"} />
    </form>
  );
}

const errProps = (name: ApplyField, error?: string) =>
  error ? { "aria-invalid": true, "aria-describedby": `${name}-error`, className: "border-brand" } : {};

function Submit({ label, pendingLabel }: { label: string; pendingLabel: string }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" size="lg" disabled={pending}>
      {pending ? pendingLabel : label}
    </Button>
  );
}

function Field({
  name,
  label,
  error,
  children,
}: {
  name: ApplyField;
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="block eyebrow text-ink-soft mb-1">{label}</span>
      {children}
      {error && (
        <span id={`${name}-error`} className="mt-1.5 block text-xs text-brand">
          {error}
        </span>
      )}
    </label>
  );
}
