"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { concerns } from "@/lib/data";
import { useLocale } from "@/lib/locale-provider";
import { Reveal, RevealStagger } from "@/components/common/scroll-reveal";

export function ConcernsSection() {
  const { t, locale } = useLocale();

  return (
    <section className="bg-paper">
      <div className="container-bleed py-16 lg:py-24">
        <div className="grid grid-cols-12 gap-y-10 gap-x-8 mb-12">
          <Reveal className="col-span-12 lg:col-span-5">
            <div className="eyebrow text-brand">{t.home.concerns.eyebrow}</div>
            <h2 className="mt-3 font-display text-3xl md:text-5xl lg:text-6xl tracking-tight balance">
              {t.home.concerns.title}
            </h2>
          </Reveal>
          <Reveal className="col-span-12 lg:col-span-6 lg:col-start-7" delay={0.05}>
            <p className="text-base md:text-lg text-ink-muted leading-relaxed pretty max-w-prose">
              {t.home.concerns.subtitle}
            </p>
          </Reveal>
        </div>

        <RevealStagger
          as="ul"
          className="border-t border-line"
          stagger={0.06}
          distance={20}
        >
          {concerns.map((c, i) => {
            const Icon = c.icon;
            return (
              <li key={c.slug} className="border-b border-line">
                <Link
                  href={`/products?concern=${c.slug}`}
                  className="group grid grid-cols-12 items-center gap-4 py-6 lg:py-8 transition-colors hover:bg-brand-tint/40"
                >
                  <div className="col-span-2 sm:col-span-1 tabular-nums text-eyebrow text-ink-soft">
                    {String(i + 1).padStart(2, "0")}
                  </div>

                  <div className="col-span-9 sm:col-span-7 lg:col-span-6 flex items-center gap-4">
                    <div className="hidden sm:inline-flex h-10 w-10 items-center justify-center bg-bone group-hover:bg-paper text-ink-muted group-hover:text-brand transition-colors">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="font-display text-2xl md:text-3xl text-ink group-hover:text-brand transition-colors">
                        {c.name[locale]}
                      </div>
                    </div>
                  </div>

                  <div className="hidden lg:block lg:col-span-4 text-sm text-ink-muted">
                    {c.short[locale]}
                  </div>

                  <div className="col-span-1 flex justify-end">
                    <ArrowUpRight className="h-5 w-5 text-ink-muted group-hover:text-brand transition-all duration-500 ease-out-quart group-hover:translate-x-1 group-hover:-translate-y-1" />
                  </div>
                </Link>
              </li>
            );
          })}
        </RevealStagger>
      </div>
    </section>
  );
}
