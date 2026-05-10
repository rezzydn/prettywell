"use client";

import { Truck, Sparkles, MessageCircle } from "lucide-react";
import { useLocale } from "@/lib/locale-provider";
import { Reveal } from "@/components/common/scroll-reveal";

export function Benefits() {
  const { t } = useLocale();
  const items = t.home.benefits.items;
  const icons = [Truck, Sparkles, MessageCircle];

  return (
    <section className="relative bg-paper">
      <div className="container-bleed pt-[26vh] sm:pt-[30vh] lg:pt-[34vh] pb-14 lg:pb-20">
        <Reveal className="max-w-2xl">
          <h2 className="font-display text-3xl md:text-4xl tracking-tight balance">
            {t.home.benefits.title}
          </h2>
        </Reveal>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-line border-y border-line">
          {items.map((item, i) => {
            const Icon = icons[i];
            return (
              <Reveal key={i} delay={i * 0.05} className="px-6 py-8 md:py-10 md:px-8">
                <div className="flex items-start gap-4">
                  <div className="shrink-0 inline-flex h-10 w-10 items-center justify-center bg-brand-tint text-brand">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="eyebrow text-brand">{item.kicker}</div>
                    <div className="mt-1 font-display text-xl text-ink">{item.label}</div>
                    <p className="mt-3 text-sm text-ink-muted leading-relaxed">{item.body}</p>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
