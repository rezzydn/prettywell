"use client";

import Link from "next/link";
import { ArrowUpRight, Plus } from "lucide-react";
import type { Product } from "@/lib/data";
import { useCart } from "@/lib/cart";
import { isSoldOut } from "@/lib/variants";
import { useLocale } from "@/lib/locale-provider";
import { Reveal, RevealStagger } from "@/components/common/scroll-reveal";
import { formatIDR, cn } from "@/lib/utils";
import { useHomeContent } from "@/components/home/home-content-provider";

const saving = (p: Product) => (p.comparePrice ? Math.max(0, p.comparePrice - p.price) : 0);
const savingPct = (p: Product) =>
  p.comparePrice ? Math.round((saving(p) / p.comparePrice) * 100) : 0;

function AddButton({ product, className }: { product: Product; className?: string }) {
  const { t, locale } = useLocale();
  const add = useCart((s) => s.add);
  if (isSoldOut(product)) {
    return (
      <span
        className={cn(
          "inline-flex items-center justify-center h-11 px-4 rounded-full text-sm font-medium opacity-70",
          className,
        )}
      >
        {locale === "id" ? "Stok habis" : "Sold out"}
      </span>
    );
  }
  if (product.variants.length > 0) {
    const label = locale === "id" ? `Pilih ${product.optionName.id.toLowerCase()}` : `Choose ${product.optionName.en.toLowerCase()}`;
    return (
      <Link
        href={`/products/${product.slug}`}
        aria-label={`${label}: ${product.name}`}
        className={cn(
          "inline-flex items-center justify-center gap-1.5 h-11 min-w-11 px-4 rounded-full text-sm font-medium transition-colors duration-300 ease-out-quart",
          className,
        )}
      >
        <ArrowUpRight className="h-4 w-4" aria-hidden />
        <span className="hidden sm:inline">{label}</span>
      </Link>
    );
  }
  return (
    <button
      type="button"
      onClick={() =>
        add(
          {
            id: product.id,
            slug: product.slug,
            name: product.name,
            price: product.price,
            image: product.images[0],
            size: product.size,
          },
          1,
        )
      }
      aria-label={`${t.product.addToCart}: ${product.name}`}
      className={cn(
        "inline-flex items-center justify-center gap-1.5 h-11 min-w-11 px-4 rounded-full text-sm font-medium transition-colors duration-300 ease-out-quart",
        className,
      )}
    >
      <Plus className="h-4 w-4" aria-hidden />
      <span className="hidden sm:inline">{t.home.bundle.add}</span>
    </button>
  );
}

function Price({ product, invert }: { product: Product; invert?: boolean }) {
  const { t } = useLocale();
  return (
    <div className="tabular-nums">
      <div className={cn("text-lg font-medium", invert ? "text-paper" : "text-ink")}>
        {formatIDR(product.price)}
      </div>
      {product.comparePrice ? (
        <div className={cn("text-xs", invert ? "text-paper/70" : "text-ink-soft")}>
          {t.home.bundle.normally} <s>{formatIDR(product.comparePrice)}</s>
        </div>
      ) : null}
    </div>
  );
}

export function Bundles({ products }: { products: Product[] }) {
  const { t } = useLocale();
  const { content, l } = useHomeContent();
  const bundles = products.filter((p) => p.bundle);
  if (bundles.length === 0) return null;

  const featured = [...bundles].sort((a, b) => saving(b) - saving(a))[0];
  const rest = bundles.filter((p) => p.id !== featured.id);
  const maxPct = Math.max(...bundles.map(savingPct));

  return (
    <section className="bg-paper">
      <div className="container-bleed py-16 lg:py-28">
        <div className="grid grid-cols-12 gap-x-4 lg:gap-x-8 gap-y-5 mb-10 lg:mb-14">
          <Reveal className="col-span-12 lg:col-span-7">
            <div className="eyebrow text-brand">{l(content.bundle.eyebrow)}</div>
            <h2 className="mt-3 font-display text-4xl md:text-6xl tracking-tight leading-[0.98] balance">
              {l(content.bundle.title)}
            </h2>
          </Reveal>
          <Reveal className="col-span-12 lg:col-span-4 lg:col-start-9 lg:self-end" delay={0.05}>
            <p className="text-ink-muted leading-relaxed pretty">{l(content.bundle.subtitle)}</p>
            {maxPct > 0 && (
              <div className="mt-4 inline-flex items-center rounded-full bg-peach px-3.5 py-1.5 text-sm font-medium text-ink">
                {t.home.bundle.upTo(maxPct)}
              </div>
            )}
          </Reveal>
        </div>

        <div className="grid grid-cols-12 gap-x-4 lg:gap-x-8 gap-y-10">
          {/* Featured: the bundle with the largest rupiah saving */}
          <Reveal className="col-span-12 lg:col-span-6">
            <article className="group relative overflow-hidden bg-brand text-paper">
              <Link href={`/products/${featured.slug}`} className="block">
                <div className="aspect-[5/4] overflow-hidden bg-surface">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={featured.images[0]}
                    alt={featured.name}
                    loading="lazy"
                    className="h-full w-full object-contain mix-blend-multiply transition-transform duration-1000 ease-out-quart group-hover:scale-[1.03]"
                  />
                </div>
                <div className="px-6 pt-6 lg:px-8 lg:pt-8">
                  {saving(featured) > 0 && (
                    <div className="eyebrow text-peach">
                      {t.home.bundle.save} {formatIDR(saving(featured))}
                    </div>
                  )}
                  <h3 className="mt-2 font-display text-3xl md:text-4xl tracking-tight leading-tight balance text-paper">
                    {featured.name}
                  </h3>
                </div>
              </Link>
              <div className="flex items-end justify-between gap-4 px-6 pb-6 pt-5 lg:px-8 lg:pb-8">
                <Price product={featured} invert />
                <AddButton product={featured} className="bg-peach text-ink hover:brightness-95" />
              </div>
            </article>
          </Reveal>

          {/* Other bundles as compact rows */}
          <div className="col-span-12 lg:col-span-6 flex flex-col">
            <RevealStagger as="ul" className="border-t border-line" stagger={0.06} distance={16}>
              {rest.map((p) => (
                <li key={p.id} className="flex items-center gap-4 sm:gap-5 py-5 border-b border-line">
                  <Link href={`/products/${p.slug}`} className="group flex flex-1 min-w-0 items-center gap-4 sm:gap-5">
                    <div className="h-20 w-20 sm:h-24 sm:w-24 shrink-0 overflow-hidden bg-bone">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={p.images[0]}
                        alt=""
                        loading="lazy"
                        className="h-full w-full object-contain transition-transform duration-700 ease-out-quart group-hover:scale-[1.05]"
                      />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-display text-lg sm:text-xl leading-snug text-ink group-hover:text-brand transition-colors balance">
                        {p.name}
                      </h3>
                      <div className="mt-1.5 flex flex-wrap items-baseline gap-x-3 gap-y-1 text-sm tabular-nums">
                        <span className="font-medium text-ink">{formatIDR(p.price)}</span>
                        {p.comparePrice ? (
                          <s className="text-xs text-ink-soft">{formatIDR(p.comparePrice)}</s>
                        ) : null}
                        {saving(p) > 0 && (
                          <span className="text-xs font-medium text-brand">
                            {t.home.bundle.save} {formatIDR(saving(p))}
                          </span>
                        )}
                      </div>
                    </div>
                  </Link>
                  <AddButton
                    product={p}
                    className="shrink-0 border border-ink/15 text-ink hover:bg-ink hover:text-paper"
                  />
                </li>
              ))}
            </RevealStagger>

            <Link
              href="/products?category=bundling"
              className="mt-8 self-start inline-flex items-center gap-1.5 text-sm text-ink hover:text-brand link-underline tap"
            >
              {t.home.bundle.cta}
              <ArrowUpRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
