"use client";

import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import type { Category, Product } from "@/lib/data";
import { keyIngredients } from "@/lib/ingredients";
import { useLocale } from "@/lib/locale-provider";
import { Reveal } from "@/components/common/scroll-reveal";
import { ProductCard } from "@/components/products/product-card";
import { cn } from "@/lib/utils";
import { useHomeContent } from "@/components/home/home-content-provider";

/**
 * Fills the empty columns of a short shelf (sm and up) with the lead product's story,
 * so one- and two-product categories don't leave a hole.
 */
function WhyTile({ product, span }: { product: Product; span: number }) {
  const { t, locale } = useLocale();
  const actives = keyIngredients(product.ingredients, 5);
  return (
    <li
      className={cn(
        "hidden sm:flex flex-col justify-between bg-paper border border-line p-6 lg:p-8",
        span === 2 ? "sm:col-span-2" : "sm:col-span-1",
      )}
    >
      <div>
        <div className="eyebrow text-brand">{t.home.range.why}</div>
        <p
          className={cn(
            "mt-4 font-display tracking-tight text-ink pretty",
            span === 2 ? "text-2xl lg:text-3xl leading-snug" : "text-xl leading-snug",
          )}
        >
          {product.shortDesc[locale]}
        </p>
      </div>
      <div className="mt-8">
        {actives.length > 0 && (
          <ul className="flex flex-wrap gap-2" aria-label={t.home.range.keyIngredients}>
            {actives.map((a) => (
              <li key={a} className="rounded-full bg-brand-tint px-3 py-1 text-xs text-brand-ink">
                {a}
              </li>
            ))}
          </ul>
        )}
        <Link
          href={`/products/${product.slug}`}
          className="mt-6 inline-flex items-center gap-1.5 text-sm text-ink hover:text-brand link-underline tap"
        >
          {t.home.range.details}
          <ArrowRight className="h-3.5 w-3.5" aria-hidden />
        </Link>
      </div>
    </li>
  );
}

/** The whole single-product range, one shelf per category. Bundles have their own section. */
export function Range({ categories, products }: { categories: Category[]; products: Product[] }) {
  const { t, locale } = useLocale();
  const { content, l } = useHomeContent();

  const shelves = categories
    .map((category) => ({
      category,
      items: products.filter((p) => p.category === category.slug && !p.bundle),
    }))
    .filter((s) => s.items.length > 0);

  if (shelves.length === 0) return null;

  return (
    <section className="bg-bone/50 border-y border-line">
      <div className="container-bleed py-16 lg:py-28">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between mb-12 lg:mb-16">
          <Reveal className="max-w-3xl">
            <div className="eyebrow text-brand">{l(content.range.eyebrow)}</div>
            <h2 className="mt-3 font-display text-4xl md:text-6xl tracking-tight leading-[0.98] balance">
              {l(content.range.title)}
            </h2>
            <p className="mt-5 text-ink-muted max-w-prose pretty">{l(content.range.subtitle)}</p>
          </Reveal>
          <Link
            href="/products"
            className="inline-flex shrink-0 items-center gap-1.5 text-sm text-ink hover:text-brand link-underline tap"
          >
            {t.home.range.seeAll}
            <ArrowUpRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>

        <div className="border-t border-line">
          {shelves.map(({ category, items }, si) => (
            <Reveal
              key={category.slug}
              className="grid grid-cols-12 gap-x-4 lg:gap-x-8 gap-y-6 py-10 lg:py-14 border-b border-line"
              delay={0.04}
            >
              <div className="col-span-12 lg:col-span-4 lg:pr-6">
                <div className="flex items-baseline gap-4 lg:block">
                  <span className="eyebrow text-ink-soft tabular-nums">
                    {String(si + 1).padStart(2, "0")}
                  </span>
                  <h3 className="lg:mt-3 font-display text-3xl md:text-4xl tracking-tight">
                    {category.name[locale]}
                  </h3>
                </div>
                <p className="mt-3 text-sm text-ink-muted leading-relaxed max-w-sm pretty">
                  {category.tagline[locale]}
                </p>
                <Link
                  href={`/products?category=${category.slug}`}
                  className="mt-5 inline-flex items-center gap-1.5 text-sm text-brand hover:text-brand-ink link-underline tap"
                >
                  {category.name[locale]}
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                </Link>
              </div>

              <ul className="relative col-span-12 lg:col-span-8 min-w-0 flex sm:grid sm:grid-cols-3 gap-4 lg:gap-6 overflow-x-auto sm:overflow-visible snap-x snap-mandatory scroll-px-5 scrollbar-hide -mx-5 px-5 sm:mx-0 sm:px-0 sm:scroll-px-0">
                {items.map((p) => {
                  const actives = keyIngredients(p.ingredients);
                  return (
                    <li key={p.id} className="snap-start shrink-0 w-[64%] sm:w-auto">
                      <ProductCard product={p} variant="minimal" />
                      {actives.length > 0 && (
                        <p className="mt-2 text-xs text-ink-muted leading-relaxed">
                          <span className="sr-only">{t.home.range.keyIngredients}: </span>
                          {actives.join(" · ")}
                        </p>
                      )}
                    </li>
                  );
                })}
                {items.length < 3 && <WhyTile product={items[0]} span={3 - items.length} />}
              </ul>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
