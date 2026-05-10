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
          variant === "minimal" ? "aspect-[4/5]" : variant === "wide" ? "aspect-[5/4]" : "aspect-[4/5]",
        )}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={img}
          alt={product.name}
          className="h-full w-full object-cover transition-all duration-700 ease-out-quart group-hover:scale-[1.03]"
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

        <button
          onClick={onAdd}
          className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 bg-paper/95 hover:bg-ink hover:text-paper text-ink px-3.5 h-9 text-xs font-medium md:opacity-0 md:translate-y-2 md:group-hover:opacity-100 md:group-hover:translate-y-0 transition-all duration-500 ease-out-quart"
          aria-label={t.product.addToCart}
        >
          <ShoppingBag className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">{t.product.addToCart}</span>
        </button>
      </div>

      <div className="mt-4 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="text-eyebrow text-ink-soft truncate">{product.size}</div>
          <h3 className="mt-1 font-display text-lg leading-snug text-ink group-hover:text-brand transition-colors balance">
            {product.name}
          </h3>
        </div>
        <div className="text-right shrink-0">
          {product.comparePrice && (
            <div className="text-xs line-through text-ink-soft tabular-nums">
              {formatIDR(product.comparePrice)}
            </div>
          )}
          <div className="text-sm font-medium tabular-nums">{formatIDR(product.price)}</div>
        </div>
      </div>
    </Link>
  );
}
