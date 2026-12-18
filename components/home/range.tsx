"use client";

import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import type { Category, Product } from "@/lib/data";
import { useLocale } from "@/lib/locale-provider";
import { Reveal } from "@/components/common/scroll-reveal";
import { cn, formatIDR } from "@/lib/utils";
import { useHomeContent } from "@/components/home/home-content-provider";

/**
 * The single-product range as one row of category tiles linking to each catalog filter.
 * The finder above already shows individual products, so this stays a compact index.
 */
export function Range({ categories, products }: { categories: Category[]; products: Product[] }) {
  const { t, locale } = useLocale();
  const { content, l } = useHomeContent();
  const id = locale === "id";

  const tiles = categories
    .map((category) => {
      const items = products
        .filter((p) => p.category === category.slug && !p.bundle)
        .sort((a, b) => b.reviewCount - a.reviewCount);
      return {
        category,
        count: items.length,
        from: items.length ? Math.min(...items.map((p) => p.price)) : 0,
        image: items[0]?.images[0] ?? category.cover,
      };
    })
    .filter((tile) => tile.count > 0);

  if (tiles.length === 0) return null;

  return (
    <section className="bg-bone/50 border-y border-line">
      <div className="container-bleed py-16 lg:py-24">
        <div className="mb-10 flex flex-col gap-5 md:flex-row md:items-end md:justify-between lg:mb-12">
          <Reveal className="max-w-3xl">
            <div className="eyebrow text-brand">{l(content.range.eyebrow)}</div>
            <h2 className="mt-3 font-display text-4xl md:text-5xl lg:text-6xl tracking-tight leading-[0.98] balance">
              {l(content.range.title)}
            </h2>
            <p className="mt-4 max-w-prose text-ink-muted pretty">{l(content.range.subtitle)}</p>
          </Reveal>
          <Link
            href="/products"
            className="tap inline-flex shrink-0 items-center gap-1.5 text-sm text-ink hover:text-brand link-underline"
          >
            {t.home.range.seeAll}
            <ArrowUpRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>

        <ul
          className={cn(
            "grid grid-cols-2 gap-3 sm:gap-4 lg:gap-5",
            tiles.length >= 5 ? "lg:grid-cols-5" : tiles.length === 4 ? "sm:grid-cols-4" : "sm:grid-cols-3",
            tiles.length >= 5 && "sm:grid-cols-3",
          )}
        >
          {tiles.map(({ category, count, from, image }, i) => (
            // With an odd count on phones, the first tile spans the row so the grid closes evenly.
            <li key={category.slug} className={cn(tiles.length % 2 === 1 && i === 0 && "col-span-2 sm:col-span-1")}>
              <Reveal delay={0.04 * i} className="h-full">
                <Link
                  href={`/products?category=${category.slug}`}
                  className="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-paper transition-[border-color,box-shadow] duration-300 ease-out-quart hover:border-brand/40 hover:shadow-[0_18px_40px_-24px_rgba(60,20,40,0.35)]"
                >
                  <div
                    className={cn(
                      "relative overflow-hidden bg-bone/60",
                      tiles.length % 2 === 1 && i === 0 ? "aspect-[2/1] sm:aspect-square" : "aspect-square",
                    )}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={image}
                      alt=""
                      loading="lazy"
                      className="h-full w-full object-contain transition-transform duration-700 ease-out-quart group-hover:scale-[1.04]"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-4 sm:p-5">
                    <h3 className="font-display text-xl tracking-tight sm:text-2xl group-hover:text-brand transition-colors">
                      {category.name[locale]}
                    </h3>
                    <p className="mt-1.5 line-clamp-2 text-[13px] leading-snug text-ink-muted">
                      {category.tagline[locale]}
                    </p>
                    <div className="mt-auto flex items-end justify-between gap-2 pt-4">
                      <span className="text-xs text-ink-soft">
                        {count} {id ? "produk" : count === 1 ? "product" : "products"}
                        <span className="mt-0.5 block whitespace-nowrap text-sm font-medium tabular-nums text-ink">
                          <span className="font-normal text-ink-soft">{id ? "mulai " : "from "}</span>
                          {formatIDR(from)}
                        </span>
                      </span>
                      <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-tint text-brand transition-colors group-hover:bg-brand group-hover:text-paper">
                        <ArrowRight className="h-4 w-4" aria-hidden />
                      </span>
                    </div>
                  </div>
                </Link>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
