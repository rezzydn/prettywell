"use client";

import Link from "next/link";
import { useState } from "react";
import { Minus, Plus, ShoppingBag, Star, ChevronRight } from "lucide-react";
import { useCart } from "@/lib/cart";
import { useLocale } from "@/lib/locale-provider";
import { formatIDR, cn } from "@/lib/utils";
import type { Product } from "@/lib/data";
import { ProductCard } from "@/components/products/product-card";
import { Reveal } from "@/components/common/scroll-reveal";

export function ProductDetail({ product, related }: { product: Product; related: Product[] }) {
  const { t, locale } = useLocale();
  const add = useCart((s) => s.add);
  const setOpen = useCart((s) => s.setOpen);
  const [qty, setQty] = useState(1);
  const [imgIdx, setImgIdx] = useState(0);
  const [tab, setTab] = useState<"about" | "ingredients" | "howto">("about");

  const addLine = () => {
    add(
      {
        id: product.id,
        slug: product.slug,
        name: product.name,
        price: product.price,
        image: product.images[0],
        size: product.size,
      },
      qty,
    );
    setOpen(true);
  };

  return (
    <>
      <section className="bg-paper">
        <div className="container-bleed pt-8 pb-16 lg:pb-24">
          {/* Breadcrumb */}
          <nav className="flex items-center gap-1.5 text-eyebrow text-ink-soft mb-8">
            <Link href="/" className="hover:text-brand">
              {t.nav.home}
            </Link>
            <ChevronRight className="h-3 w-3" />
            <Link href="/products" className="hover:text-brand">
              {t.nav.products}
            </Link>
            <ChevronRight className="h-3 w-3" />
            <span className="text-ink truncate max-w-[20ch]">{product.name}</span>
          </nav>

          <div className="grid grid-cols-12 gap-x-6 gap-y-10">
            {/* Gallery */}
            <div className="col-span-12 lg:col-span-7">
              <div className="grid grid-cols-12 gap-3">
                <div className="hidden sm:flex sm:col-span-2 flex-col gap-3">
                  {product.images.map((src, i) => (
                    <button
                      key={i}
                      onClick={() => setImgIdx(i)}
                      className={cn(
                        "aspect-square overflow-hidden border-2 transition-colors",
                        imgIdx === i ? "border-brand" : "border-transparent hover:border-line",
                      )}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={src} alt="" className="h-full w-full object-cover" />
                    </button>
                  ))}
                </div>
                <div className="col-span-12 sm:col-span-10">
                  <div className="aspect-[4/5] bg-bone overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={product.images[imgIdx]}
                      alt={product.name}
                      className="h-full w-full object-cover"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Info */}
            <div className="col-span-12 lg:col-span-5 lg:pl-8 lg:sticky lg:top-28 lg:self-start">
              <div className="eyebrow text-ink-soft">{product.category}</div>
              <h1 className="mt-3 font-display text-4xl md:text-5xl tracking-tight balance">
                {product.name}
              </h1>
              <div className="mt-3 flex items-center gap-2 text-sm">
                <div className="flex items-center gap-0.5">
                  {[0, 1, 2, 3, 4].map((i) => (
                    <Star
                      key={i}
                      className={cn(
                        "h-3.5 w-3.5",
                        i < Math.round(product.rating) ? "fill-current text-brand" : "text-ink-soft",
                      )}
                    />
                  ))}
                </div>
                <span className="tabular-nums">{product.rating.toFixed(1)}</span>
                <span className="text-ink-soft">·</span>
                <span className="text-ink-soft">
                  {product.reviewCount} {t.product.review.toLowerCase()}
                </span>
              </div>

              <p className="mt-5 text-base text-ink-muted leading-relaxed pretty">
                {product.shortDesc[locale]}
              </p>

              <div className="mt-7 flex items-end gap-4">
                <div>
                  <div className="text-eyebrow text-ink-soft">{product.size}</div>
                  <div className="font-display text-3xl tabular-nums">
                    {formatIDR(product.price)}
                  </div>
                </div>
                {product.comparePrice && (
                  <div className="pb-1.5 text-sm line-through text-ink-soft tabular-nums">
                    {formatIDR(product.comparePrice)}
                  </div>
                )}
              </div>

              <div className="mt-7 flex items-stretch gap-3">
                <div className="inline-flex items-center border border-line">
                  <button
                    className="h-12 w-12 inline-flex items-center justify-center text-ink-muted hover:text-ink hover:bg-bone transition-colors"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    aria-label="Decrease"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-12 text-center text-sm tabular-nums">{qty}</span>
                  <button
                    className="h-12 w-12 inline-flex items-center justify-center text-ink-muted hover:text-ink hover:bg-bone transition-colors"
                    onClick={() => setQty((q) => q + 1)}
                    aria-label="Increase"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
                <button
                  onClick={addLine}
                  className="flex-1 h-12 inline-flex items-center justify-center gap-2 bg-brand text-paper hover:bg-brand-ink transition-colors text-sm font-medium"
                >
                  <ShoppingBag className="h-4 w-4" />
                  {t.product.addToCart}
                </button>
              </div>

              <button
                onClick={() => {
                  addLine();
                }}
                className="mt-3 w-full h-12 border border-ink/15 text-ink hover:bg-ink hover:text-paper transition-colors text-sm font-medium"
              >
                {t.product.buyNow}
              </button>

              {/* Tabs */}
              <div className="mt-10 border-t border-line">
                <div className="flex gap-6 mt-4">
                  {(["about", "ingredients", "howto"] as const).map((k) => (
                    <button
                      key={k}
                      onClick={() => setTab(k)}
                      className={cn(
                        "py-2 text-eyebrow border-b-2 -mb-px transition-colors",
                        tab === k ? "text-ink border-ink" : "text-ink-soft border-transparent hover:text-ink",
                      )}
                    >
                      {k === "about" ? (locale === "id" ? "Tentang" : "About") : k === "ingredients" ? t.product.ingredients : t.product.howto}
                    </button>
                  ))}
                </div>
                <div className="mt-5 text-sm text-ink-muted leading-relaxed pretty min-h-[5rem]">
                  {tab === "about" && product.description[locale]}
                  {tab === "ingredients" && product.ingredients}
                  {tab === "howto" && product.howto[locale]}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Related */}
      {related.length > 0 && (
        <section className="bg-bone/40 border-y border-line">
          <div className="container-bleed py-16 lg:py-20">
            <Reveal className="mb-10 max-w-xl">
              <h2 className="font-display text-3xl md:text-4xl tracking-tight">
                {t.product.related}
              </h2>
            </Reveal>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-x-4 sm:gap-x-6 gap-y-10">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} variant="minimal" />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
