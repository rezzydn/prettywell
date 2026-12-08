"use client";

import { useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import { useLocale } from "@/lib/locale-provider";
import { Reveal } from "@/components/common/scroll-reveal";
import { useHomeContent } from "@/components/home/home-content-provider";

export function Newsletter() {
  const { t } = useLocale();
  const { content, l } = useHomeContent();
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);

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
              <div className="flex items-center gap-3 border-b border-ink/20 pb-3 text-ink">
                <Check className="h-5 w-5 text-brand" />
                <span className="text-sm">{email}</span>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (email) setDone(true);
                }}
                className="flex items-end border-b border-ink/30 focus-within:border-brand transition-colors"
              >
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t.home.newsletter.placeholder}
                  className="flex-1 bg-transparent outline-none py-3 text-sm placeholder:text-ink-soft"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 pl-4 py-3 text-sm font-medium text-brand hover:text-brand-ink transition-colors"
                >
                  {l(content.newsletter.cta)}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>
            )}
          </Reveal>
        </div>
      </div>
    </section>
  );
}
