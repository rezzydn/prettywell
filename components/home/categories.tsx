"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { categories, products } from "@/lib/data";
import { useLocale } from "@/lib/locale-provider";
import { Reveal } from "@/components/common/scroll-reveal";
import { ProductCard } from "@/components/products/product-card";

export function CategoriesShowcase() {
  const { t, locale } = useLocale();
  const featured = categories.filter((c) => ["moisturizer", "toner", "clay-mask"].includes(c.slug));

  return (
    <section className="bg-bone/40 border-y border-line">
      <div className="container-bleed py-16 lg:py-24">
        <div className="flex items-end justify-between gap-6 mb-12 md:mb-14">
          <Reveal>
            <div className="eyebrow text-brand">{t.home.categories.eyebrow}</div>
            <h2 className="mt-3 font-display text-3xl md:text-5xl lg:text-6xl tracking-tight balance max-w-[12ch]">
              {t.home.categories.title}
            </h2>
          </Reveal>
          <Link
            href="/products"
            className="hidden md:inline-flex items-center gap-1.5 text-sm text-ink hover:text-brand link-underline"
          >
            {t.home.categories.seeAll}
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 lg:gap-8">
          {featured.map((cat, ci) => {
            const items = products.filter((p) => p.category === cat.slug).slice(0, 2);
            return (
              <Reveal key={cat.slug} delay={ci * 0.06} className="flex flex-col">
                <div className="flex items-baseline justify-between mb-6">
                  <div>
                    <div className="eyebrow text-ink-soft">0{ci + 1}</div>
                    <h3 className="mt-1 font-display text-2xl md:text-3xl tracking-tight">
                      {cat.name[locale]}
                    </h3>
                  </div>
                  <Link
                    href={`/products?category=${cat.slug}`}
                    className="text-eyebrow text-ink-muted hover:text-brand transition-colors"
                  >
                    →
                  </Link>
                </div>

                <p className="text-sm text-ink-muted leading-relaxed mb-7 max-w-sm pretty">
                  {cat.tagline[locale]}
                </p>

                <div className="grid grid-cols-2 gap-4 lg:gap-5">
                  {items.map((p) => (
                    <ProductCard key={p.id} product={p} variant="minimal" />
                  ))}
                </div>
              </Reveal>
            );
          })}
        </div>

        <div className="md:hidden mt-10 text-center">
          <Link
            href="/products"
            className="inline-flex items-center gap-1.5 text-sm text-ink hover:text-brand link-underline"
          >
            {t.home.categories.seeAll}
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
