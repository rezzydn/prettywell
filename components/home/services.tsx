"use client";

import { Headphones, ShieldCheck, RotateCcw } from "lucide-react";
import { useLocale } from "@/lib/locale-provider";
import { Reveal } from "@/components/common/scroll-reveal";

export function Services() {
  const { t } = useLocale();
  const items = t.home.services.items;
  const icons = [Headphones, ShieldCheck, RotateCcw];

  return (
    <section className="bg-bone/40 border-y border-line">
      <div className="container-bleed py-16 lg:py-24">
        <Reveal>
          <h2 className="font-display text-3xl md:text-5xl tracking-tight balance max-w-2xl">
            {t.home.services.title}
          </h2>
        </Reveal>

        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-x-10 gap-y-12">
          {items.map((s, i) => {
            const Icon = icons[i];
            return (
              <Reveal key={i} delay={i * 0.05}>
                <Icon className="h-7 w-7 text-brand" strokeWidth={1.4} />
                <div className="mt-5 eyebrow text-ink-soft">0{i + 1}</div>
                <h3 className="mt-2 font-display text-2xl md:text-3xl tracking-tight">{s.title}</h3>
                <div className="mt-1 italic text-ink-muted text-sm">{s.sub}</div>
                <p className="mt-4 text-sm text-ink-muted leading-relaxed pretty">{s.body}</p>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
