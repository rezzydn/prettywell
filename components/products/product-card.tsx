"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Plus, Star } from "lucide-react";
import { useCart } from "@/lib/cart";
import { useLocale } from "@/lib/locale-provider";
import { formatIDR, cn } from "@/lib/utils";
import type { Product } from "@/lib/data";
import { fromPrice, isSoldOut } from "@/lib/variants";

type Variant = "default" | "wide" | "minimal";

export function ProductCard({ product, variant = "default", priority }: { product: Product; variant?: Variant; priority?: boolean }) {
  const { t, locale } = useLocale();
  const add = useCart((s) => s.add);
  const [imgIdx, setImgIdx] = useState(0);
  const img = product.images[imgIdx] ?? product.images[0];

  const hasVariants = product.variants.length > 0;
  const soldOut = isSoldOut(product);
  const shown = fromPrice(product);
  const pickLabel = locale === "id" ? `Pilih ${product.optionName.id.toLowerCase()}` : `Choose ${product.optionName.en.toLowerCase()}`;

  const onAdd = () => {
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
    );
  };

  const badgeLabel: Record<NonNullable<Product["badge"]>, { id: string; en: string }> = {
    new: { id: "Baru", en: "New" },
    best: { id: "Terlaris", en: "Best seller" },
    limited: { id: "Terbatas", en: "Limited" },
  };

  return (
    // The link and the cart button are siblings, so the button is never nested in a link.
    <div className="group flex h-full flex-col">
    <Link
      href={`/products/${product.slug}`}
      className="block flex-1"
      onMouseEnter={() => product.images.length > 1 && setImgIdx(1)}
      onMouseLeave={() => setImgIdx(0)}
    >
      <div
        className={cn(
          "relative overflow-hidden rounded-2xl bg-bone",
          variant === "wide" ? "aspect-[5/4]" : "aspect-square",
        )}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={img}
          alt={product.name}
          className="h-full w-full object-contain transition-all duration-700 ease-out-quart group-hover:scale-[1.03]"
          loading={priority ? "eager" : "lazy"}
        />

        {product.badge && (
          <div className="absolute left-3 top-3 eyebrow rounded-full bg-paper/95 px-2.5 py-1.5 text-ink">
            {badgeLabel[product.badge][locale]}
          </div>
        )}

        {product.comparePrice && (
          <div className="absolute right-3 top-3 eyebrow rounded-full bg-brand px-2.5 py-1.5 text-paper">
            {locale === "id" ? "Hemat" : "Save"}{" "}
            {Math.round(((product.comparePrice - product.price) / product.comparePrice) * 100)}%
          </div>
        )}

        {soldOut && (
          <span className="absolute bottom-3 left-3 inline-flex h-7 items-center rounded-full bg-ink px-3 text-xs font-medium text-paper">
            {locale === "id" ? "Stok habis" : "Sold out"}
          </span>
        )}
      </div>

      <div className="mt-3 sm:mt-4 min-w-0">
        <div className="text-eyebrow text-ink-soft truncate">{product.size}</div>
        <h3 className="mt-1 font-display text-base sm:text-lg leading-snug text-ink group-hover:text-brand transition-colors balance">
          {product.name}
        </h3>
        <div className="mt-1.5 flex flex-wrap items-baseline gap-x-2 tabular-nums">
          <span className="text-sm font-medium">
            {shown.from && <span className="font-normal text-ink-soft">{locale === "id" ? "Mulai " : "From "}</span>}
            {formatIDR(shown.price)}
          </span>
          {product.comparePrice && !shown.from && (
            <s className="text-xs text-ink-soft">{formatIDR(product.comparePrice)}</s>
          )}
        </div>
        {product.reviewCount > 0 && (
          <div className="mt-1.5 flex items-center gap-1 text-xs tabular-nums text-ink-soft">
            <Star className="h-3 w-3 fill-current text-brand" aria-hidden />
            <span className="font-medium text-ink">
              <span className="sr-only">Rating </span>
              {product.rating.toLocaleString(locale === "id" ? "id-ID" : "en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}
            </span>
            <span>({product.reviewCount.toLocaleString(locale === "id" ? "id-ID" : "en-US")})</span>
          </div>
        )}
        {hasVariants && (
          <div className="mt-1 text-xs text-ink-soft">
            {product.variants.length} {product.optionName[locale].toLowerCase()}
          </div>
        )}
      </div>
    </Link>

    {/* Always visible, 44px: the path from "found it" to "in my cart" is one tap. */}
    <div className="mt-3">
      {soldOut ? (
        <span className="inline-flex h-11 w-full items-center justify-center rounded-full border border-line text-xs font-medium text-ink-soft">
          {locale === "id" ? "Stok habis" : "Sold out"}
        </span>
      ) : hasVariants ? (
        <Link
          href={`/products/${product.slug}`}
          aria-label={`${pickLabel}: ${product.name}`}
          className="inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-full border border-ink/15 text-sm font-medium text-ink transition-colors duration-300 ease-out-quart hover:border-brand hover:bg-brand hover:text-paper"
        >
          {pickLabel}
          <ArrowRight className="h-3.5 w-3.5" aria-hidden />
        </Link>
      ) : (
        <button
          type="button"
          onClick={onAdd}
          aria-label={`${t.product.addToCart}: ${product.name}`}
          className="inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-full border border-ink/15 text-sm font-medium text-ink transition-colors duration-300 ease-out-quart hover:border-brand hover:bg-brand hover:text-paper"
        >
          <Plus className="h-4 w-4" aria-hidden />
          {locale === "id" ? "Keranjang" : "Add to cart"}
        </button>
      )}
    </div>
    </div>
  );
}
