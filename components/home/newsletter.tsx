"use client";

import { useState, useTransition } from "react";
import { ArrowRight, Check, Loader2 } from "lucide-react";
import { useLocale } from "@/lib/locale-provider";
import { Reveal } from "@/components/common/scroll-reveal";
import { useHomeContent } from "@/components/home/home-content-provider";
import { subscribeNewsletter } from "@/app/(shop)/newsletter/actions";

const COPY = {
  id: {
    done: (email: string) => `Terima kasih! ${email} sudah terdaftar. Surat berikutnya langsung ke inbox-mu.`,
    invalid: "Email belum valid, contoh kamu@email.com.",
    busy: "Sedang ramai. Coba lagi beberapa menit lagi.",
    server: "Belum tersimpan. Coba lagi sebentar lagi.",
    label: "Alamat email",
  },
  en: {
    done: (email: string) => `Thank you! ${email} is on the list. The next letter goes straight to your inbox.`,
    invalid: "That email doesn't look right, e.g. you@email.com.",
    busy: "We're busy right now. Please try again in a few minutes.",
    server: "That didn't save. Please try again in a moment.",
    label: "Email address",
  },
};

export function Newsletter() {
  const { t, locale } = useLocale();
  const { content, l } = useHomeContent();
  const copy = COPY[locale === "en" ? "en" : "id"];
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [done, setDone] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const value = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) {
      setError(copy.invalid);
      return;
    }
    setError(null);
    start(async () => {
      try {
        const res = await subscribeNewsletter({ email: value, locale, source: "home", website });
        if (res.ok) setDone(value);
        else setError(copy[res.error]);
      } catch {
        setError(copy.server);
      }
    });
  };

  return (
    <section className="bg-brand-tint">
      <div className="container-bleed py-16 lg:py-24">
        <div className="grid grid-cols-12 gap-x-6 gap-y-8 items-center">
          <Reveal className="col-span-12 md:col-span-7">
            <div className="eyebrow text-brand">{l(content.newsletter.eyebrow)}</div>
            <h2 className="mt-3 font-display text-3xl md:text-5xl tracking-tight balance">
              {l(content.newsletter.title)}
            </h2>
            <p className="mt-4 text-ink-muted max-w-prose pretty">{l(content.newsletter.subtitle)}</p>
          </Reveal>

          <Reveal className="col-span-12 md:col-span-5" delay={0.05}>
            {done ? (
              <div role="status" className="flex items-start gap-3 border-b border-ink/20 pb-3 text-ink">
                <Check className="mt-0.5 h-5 w-5 shrink-0 text-brand" aria-hidden />
                <span className="text-sm pretty">{copy.done(done)}</span>
              </div>
            ) : (
              <form onSubmit={submit} noValidate>
                <div className="flex items-end border-b border-ink/30 focus-within:border-brand transition-colors">
                  <label htmlFor="newsletter-email" className="sr-only">
                    {copy.label}
                  </label>
                  <input
                    id="newsletter-email"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    required
                    maxLength={254}
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (error) setError(null);
                    }}
                    placeholder={t.home.newsletter.placeholder}
                    aria-invalid={!!error || undefined}
                    aria-describedby={error ? "newsletter-error" : undefined}
                    className="flex-1 min-w-0 bg-transparent outline-none py-3 text-sm placeholder:text-ink-soft"
                  />
                  {/* Hidden from people; bots fill it in. */}
                  <input
                    type="text"
                    name="website"
                    tabIndex={-1}
                    autoComplete="off"
                    aria-hidden
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                    className="absolute -left-[9999px] h-px w-px opacity-0"
                  />
                  <button
                    type="submit"
                    disabled={pending}
                    className="inline-flex items-center gap-2 pl-4 py-3 text-sm font-medium text-brand hover:text-brand-ink transition-colors disabled:opacity-60"
                  >
                    {l(content.newsletter.cta)}
                    {pending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <ArrowRight className="h-4 w-4" aria-hidden />}
                  </button>
                </div>
                {error && (
                  <p id="newsletter-error" role="alert" className="mt-2 text-xs text-brand">
                    {error}
                  </p>
                )}
              </form>
            )}
          </Reveal>
        </div>
      </div>
    </section>
  );
}
