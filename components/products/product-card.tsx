"use client";

import Link from "next/link";
import { useState } from "react";
import { ShoppingBag } from "lucide-react";
import { useCart } from "@/lib/cart";
import { useLocale } from "@/lib/locale-provider";
import { formatIDR, cn } from "@/lib/utils";
import type { Product } from "@/lib/data";

type Variant = "default" | "wide" | "minimal";

export function ProductCard({ product, variant = "default", priority }: { product: Product; variant?: Variant; priority?: boolean }) {
  const { t, locale } = useLocale();
  const add = useCart((s) => s.add);
  const [imgIdx, setImgIdx] = useState(0);
  const img = product.images[imgIdx] ?? product.images[0];

  const onAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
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
    <Link
      href={`/products/${product.slug}`}
      className="group block"
      onMouseEnter={() => product.images.length > 1 && setImgIdx(1)}
      onMouseLeave={() => setImgIdx(0)}
    >
      <div
        className={cn(
          "relative overflow-hidden bg-bone",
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
          <div className="absolute left-3 top-3 eyebrow bg-paper/95 px-2 py-1 text-ink">
            {badgeLabel[product.badge][locale]}
          </div>
        )}

        {product.comparePrice && (
          <div className="absolute right-3 top-3 eyebrow bg-brand text-paper px-2 py-1">
            {locale === "id" ? "Hemat" : "Save"}{" "}
            {Math.round(((product.comparePrice - product.price) / product.comparePrice) * 100)}%
          </div>
        )}

        {product.stock === 0 ? (
          <span className="absolute bottom-3 right-3 inline-flex items-center bg-ink text-paper px-3.5 h-9 text-xs font-medium">
            {locale === "id" ? "Stok habis" : "Sold out"}
          </span>
        ) : (
          <button
            type="button"
            onClick={onAdd}
            className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 bg-paper/95 hover:bg-ink hover:text-paper text-ink px-3.5 h-9 text-xs font-medium [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:translate-y-2 [@media(hover:hover)]:group-hover:opacity-100 [@media(hover:hover)]:group-hover:translate-y-0 [@media(hover:hover)]:focus-visible:opacity-100 [@media(hover:hover)]:focus-visible:translate-y-0 transition-all duration-500 ease-out-quart"
            aria-label={`${t.product.addToCart}: ${product.name}`}
          >
            <ShoppingBag className="h-3.5 w-3.5" aria-hidden />
            <span className="hidden sm:inline">{t.product.addToCart}</span>
          </button>
        )}
      </div>

      <div className="mt-3 sm:mt-4 min-w-0">
        <div className="text-eyebrow text-ink-soft truncate">{product.size}</div>
        <h3 className="mt-1 font-display text-base sm:text-lg leading-snug text-ink group-hover:text-brand transition-colors balance">
          {product.name}
        </h3>
        <div className="mt-1.5 flex flex-wrap items-baseline gap-x-2 tabular-nums">
          <span className="text-sm font-medium">{formatIDR(product.price)}</span>
          {product.comparePrice && (
            <s className="text-xs text-ink-soft">{formatIDR(product.comparePrice)}</s>
          )}
        </div>
      </div>
    </Link>
  );
}
