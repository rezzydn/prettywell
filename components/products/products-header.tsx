"use client";

import { Star } from "lucide-react";
import { useLocale } from "@/lib/locale-provider";
import { PageHeader } from "@/components/products/page-header";

export type ShelfStats = {
  count: number;
  minPrice: number;
  maxPrice: number;
  rating: number;
  reviewCount: number;
};

export function ProductsHeader({ stats }: { stats: ShelfStats }) {
  const { locale } = useLocale();
  const id = locale === "id";
  const fmt = new Intl.NumberFormat(id ? "id-ID" : "en-US");

  return (
    <PageHeader
      eyebrow={id ? "Etalase" : "The shelf"}
      title={id ? ["Semua produk,", "satu rak,", "tanpa drama."] : ["All products,", "one shelf,", "no drama."]}
      subtitle={
        id
          ? "Pilih dari concern kulitmu atau jenis produknya. Komposisi lengkap ada di setiap halaman produk, tanpa disembunyikan."
          : "Start from your skin concern or the product type. Full ingredient lists are on every product page, nothing hidden."
      }
      aside={
        stats.count > 0 && (
        <dl className="grid grid-cols-3 border-t border-line pt-5 text-sm">
          <div>
            <dt className="text-ink-soft">{id ? "Produk" : "Products"}</dt>
            <dd className="mt-1 font-display text-xl sm:text-2xl tabular-nums whitespace-nowrap">{stats.count}</dd>
          </div>
          <div>
            <dt className="text-ink-soft">{id ? "Harga" : "Price"}</dt>
            <dd className="mt-1 font-display text-xl sm:text-2xl tabular-nums whitespace-nowrap leading-tight">
              {shortIDR(stats.minPrice, id)}
              <span className="text-ink-soft">–</span>
              {shortIDR(stats.maxPrice, id).replace(/^Rp/, "")}
            </dd>
          </div>
          <div>
            <dt className="text-ink-soft">{id ? "Ulasan" : "Reviews"}</dt>
            <dd className="mt-1 flex items-baseline gap-1.5">
              <span className="font-display text-xl sm:text-2xl tabular-nums whitespace-nowrap">
                {stats.rating.toLocaleString(id ? "id-ID" : "en-US", { maximumFractionDigits: 1 })}
              </span>
              <Star className="h-3.5 w-3.5 fill-current text-brand" aria-hidden />
              <span className="text-ink-soft tabular-nums">{fmt.format(stats.reviewCount)}</span>
            </dd>
          </div>
        </dl>
        )
      }
    />
  );
}

/** Compact rupiah for tight spaces: Rp18rb (id) / Rp18k (en). */
function shortIDR(value: number, id: boolean) {
  return `Rp${Math.round(value / 1000)}${id ? "rb" : "k"}`;
}
