"use client";

import { ArrowUpRight } from "lucide-react";
import { marketplaces } from "@/lib/data";
import { useLocale } from "@/lib/locale-provider";
import { Reveal, RevealStagger } from "@/components/common/scroll-reveal";

export function Marketplaces() {
  const { t } = useLocale();
  return (
    <section className="bg-paper">
      <div className="container-bleed py-14 lg:py-20">
        <Reveal className="flex items-end justify-between gap-6 mb-8">
          <div>
            <div className="eyebrow text-brand">{t.home.marketplaces.eyebrow}</div>
            <h2 className="mt-3 font-display text-2xl md:text-4xl tracking-tight">
              {t.home.marketplaces.title}
            </h2>
          </div>
        </Reveal>

        <RevealStagger
          className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 border-t border-l border-line"
          stagger={0.05}
          distance={18}
        >
          {marketplaces.map((m) => (
            <a
              key={m.name}
              href={m.href}
              target="_blank"
              rel="noreferrer noopener"
              className="group border-b border-r border-line aspect-[3/2] flex items-center justify-center px-4 hover:bg-brand-tint/40 transition-colors"
            >
              <span className="font-display text-xl md:text-2xl tracking-tight text-ink group-hover:text-brand transition-colors flex items-center gap-1.5">
                {m.name}
                <ArrowUpRight className="h-4 w-4 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-500 ease-out-quart" />
              </span>
            </a>
          ))}
        </RevealStagger>
      </div>
    </section>
  );
}
