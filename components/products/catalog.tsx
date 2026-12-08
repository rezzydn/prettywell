"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { ChevronDown, X } from "lucide-react";
import type { Category, Concern, Product } from "@/lib/data";
import { useLocale } from "@/lib/locale-provider";
import { ProductCard } from "@/components/products/product-card";
import { cn } from "@/lib/utils";
import { concernIcon } from "@/lib/concern-icons";
import type { LucideIcon } from "lucide-react";

type SortKey = "newest" | "priceAsc" | "priceDesc" | "popular";

export function Catalog({
  products,
  categories,
  concerns,
}: {
  products: Product[];
  categories: Category[];
  concerns: Concern[];
}) {
  const { t, locale } = useLocale();
  const router = useRouter();
  const params = useSearchParams();

  const activeCategory = params.get("category") ?? "";
  const activeConcern = params.get("concern") ?? "";
  const [sort, setSort] = useState<SortKey>("popular");

  const filtered = useMemo(() => {
    let list: Product[] = [...products];
    if (activeCategory) list = list.filter((p) => p.category === activeCategory);
    if (activeConcern) list = list.filter((p) => p.concerns.includes(activeConcern));
    switch (sort) {
      case "priceAsc":
        list.sort((a, b) => a.price - b.price);
        break;
      case "priceDesc":
        list.sort((a, b) => b.price - a.price);
        break;
      case "newest":
        list.sort((a, b) => (a.badge === "new" ? -1 : b.badge === "new" ? 1 : 0));
        break;
      case "popular":
      default:
        list.sort((a, b) => b.reviewCount - a.reviewCount);
    }
    return list;
  }, [products, activeCategory, activeConcern, sort]);

  const setParam = (key: string, value: string | null) => {
    const sp = new URLSearchParams(params.toString());
    if (value) sp.set(key, value);
    else sp.delete(key);
    router.push(`/products${sp.toString() ? `?${sp.toString()}` : ""}`, { scroll: false });
  };

  const clearAll = () => router.push("/products", { scroll: false });
  const hasFilter = !!(activeCategory || activeConcern);

  return (
    <section className="bg-paper">
      <div className="container-bleed py-10">
        <div className="grid grid-cols-12 gap-x-6 gap-y-10">
          {/* Sidebar (desktop) */}
          <aside className="hidden lg:block lg:col-span-3 lg:sticky lg:top-28 lg:self-start">
            <FilterGroup
              eyebrow={locale === "id" ? "Kulit kamu lagi kenapa?" : "What is your skin doing?"}
              items={concerns.map((c) => ({ slug: c.slug, label: c.name[locale], icon: concernIcon(c.icon) }))}
              value={activeConcern}
              onChange={(v) => setParam("concern", v === activeConcern ? null : v)}
            />
            <FilterGroup
              eyebrow={locale === "id" ? "Jenis produk" : "Product type"}
              items={categories.map((c) => ({ slug: c.slug, label: c.name[locale] }))}
              value={activeCategory}
              onChange={(v) => setParam("category", v === activeCategory ? null : v)}
            />
            {hasFilter && (
              <button
                onClick={clearAll}
                className="mt-4 text-eyebrow text-ink-soft hover:text-brand transition-colors flex items-center gap-1.5"
              >
                <X className="h-3 w-3" />
                {t.product.clear}
              </button>
            )}
          </aside>

          {/* Grid */}
          <div className="col-span-12 lg:col-span-9">
            {/* Toolbar */}
            <div className="flex items-center justify-between border-b border-line pb-4 mb-8">
              <div className="text-sm text-ink-muted tabular-nums">
                {t.product.results(filtered.length)}
              </div>
              <div className="relative">
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value as SortKey)}
                  className="appearance-none bg-transparent pr-8 pl-3 py-2 text-sm text-ink border border-line hover:border-ink/40 focus:border-brand outline-none transition-colors"
                  aria-label={t.product.sort}
                >
                  <option value="popular">{t.product.sortOptions.popular}</option>
                  <option value="newest">{t.product.sortOptions.newest}</option>
                  <option value="priceAsc">{t.product.sortOptions.priceAsc}</option>
                  <option value="priceDesc">{t.product.sortOptions.priceDesc}</option>
                </select>
                <ChevronDown className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-ink-soft" />
              </div>
            </div>

            {/* Mobile filter chips */}
            <MobileFilters
              categories={categories}
              concerns={concerns}
              activeCategory={activeCategory}
              activeConcern={activeConcern}
              onCategory={(v) => setParam("category", v === activeCategory ? null : v)}
              onConcern={(v) => setParam("concern", v === activeConcern ? null : v)}
              onClear={clearAll}
            />

            {filtered.length === 0 ? (
              <div className="py-24 text-center">
                <p className="font-display text-2xl text-ink-muted balance max-w-md mx-auto">
                  {t.product.empty}
                </p>
                <button
                  onClick={clearAll}
                  className="mt-6 inline-flex items-center gap-1.5 text-sm text-brand hover:text-brand-ink link-underline"
                >
                  {t.product.clear}
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-x-4 sm:gap-x-6 gap-y-10 lg:gap-y-14">
                {filtered.map((p, i) => (
                  <ProductCard key={p.id} product={p} priority={i < 3} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function FilterGroup({
  eyebrow,
  items,
  value,
  onChange,
}: {
  eyebrow: string;
  items: { slug: string; label: string; icon?: LucideIcon }[];
  value: string;
  onChange: (slug: string) => void;
}) {
  return (
    <fieldset className="mb-10">
      <legend className="eyebrow text-ink-soft mb-3">{eyebrow}</legend>
      <ul className="border-t border-line">
        {items.map((it) => {
          const Icon = it.icon;
          const on = value === it.slug;
          return (
            <li key={it.slug} className="border-b border-line">
              <button
                type="button"
                aria-pressed={on}
                onClick={() => onChange(it.slug)}
                className={cn(
                  "flex w-full min-h-11 items-center gap-3 text-left text-sm transition-colors",
                  on ? "text-brand font-medium" : "text-ink hover:text-brand",
                )}
              >
                {Icon && <Icon aria-hidden className="h-4 w-4 shrink-0 text-brand" />}
                <span className="flex-1">{it.label}</span>
                {on && <X aria-hidden className="h-3.5 w-3.5" />}
              </button>
            </li>
          );
        })}
      </ul>
    </fieldset>
  );
}

function MobileFilters({
  categories,
  concerns,
  activeCategory,
  activeConcern,
  onCategory,
  onConcern,
  onClear,
}: {
  categories: Category[];
  concerns: Concern[];
  activeCategory: string;
  activeConcern: string;
  onCategory: (v: string) => void;
  onConcern: (v: string) => void;
  onClear: () => void;
}) {
  const { t, locale } = useLocale();
  const has = !!(activeCategory || activeConcern);
  return (
    <div className="lg:hidden mb-6 -mx-5 sm:mx-0">
      <div className="relative flex gap-2 overflow-x-auto px-5 sm:px-0 scrollbar-hide pb-1">
        {concerns.map((c) => (
          <Chip
            key={c.slug}
            active={activeConcern === c.slug}
            onClick={() => onConcern(c.slug)}
          >
            {c.name[locale]}
          </Chip>
        ))}
      </div>
      <div className="relative flex gap-2 overflow-x-auto px-5 sm:px-0 scrollbar-hide mt-2 pb-1">
        {categories.map((c) => (
          <Chip
            key={c.slug}
            active={activeCategory === c.slug}
            onClick={() => onCategory(c.slug)}
          >
            {c.name[locale]}
          </Chip>
        ))}
      </div>
      {has && (
        <button
          onClick={onClear}
          className="mt-3 ml-5 sm:ml-0 inline-flex items-center gap-1 text-eyebrow text-brand"
        >
          <X className="h-3 w-3" />
          {t.product.clear}
        </button>
      )}
    </div>
  );
}

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "shrink-0 text-sm whitespace-nowrap px-4 h-11 inline-flex items-center border transition-colors",
        active ? "bg-ink text-paper border-ink" : "border-line text-ink hover:border-ink/40",
      )}
    >
      {children}
    </button>
  );
}
