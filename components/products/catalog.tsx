"use client";

import { useMemo, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { ChevronDown, X } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { Category, Concern, Product } from "@/lib/data";
import { useLocale } from "@/lib/locale-provider";
import { ProductCard } from "@/components/products/product-card";
import { cn } from "@/lib/utils";
import { concernIcon } from "@/lib/concern-icons";

type SortKey = "newest" | "priceAsc" | "priceDesc" | "popular";

type Option = { slug: string; label: string; icon?: LucideIcon; count: number };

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
  const id = locale === "id";
  const router = useRouter();
  const params = useSearchParams();

  // Unknown slugs (old links, typos) are ignored rather than silently emptying the shelf.
  const rawCategory = params.get("category") ?? "";
  const rawConcern = params.get("concern") ?? "";
  const activeCategory = categories.some((c) => c.slug === rawCategory) ? rawCategory : "";
  const activeConcern = concerns.some((c) => c.slug === rawConcern) ? rawConcern : "";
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

  // Faceted counts: each option counts what you'd get if you picked it, given the other filter.
  const concernOptions: Option[] = useMemo(
    () =>
      concerns.map((c) => ({
        slug: c.slug,
        label: c.name[locale],
        icon: concernIcon(c.icon),
        count: products.filter(
          (p) => p.concerns.includes(c.slug) && (!activeCategory || p.category === activeCategory),
        ).length,
      })),
    [concerns, products, activeCategory, locale],
  );
  const categoryOptions: Option[] = useMemo(
    () =>
      categories.map((c) => ({
        slug: c.slug,
        label: c.name[locale],
        count: products.filter(
          (p) => p.category === c.slug && (!activeConcern || p.concerns.includes(activeConcern)),
        ).length,
      })),
    [categories, products, activeConcern, locale],
  );

  const setParam = (key: string, value: string | null) => {
    const sp = new URLSearchParams(params.toString());
    if (value) sp.set(key, value);
    else sp.delete(key);
    router.push(`/products${sp.toString() ? `?${sp.toString()}` : ""}`, { scroll: false });
  };
  const toggleConcern = (v: string) => setParam("concern", v === activeConcern ? null : v);
  const toggleCategory = (v: string) => setParam("category", v === activeCategory ? null : v);
  const clearAll = () => router.push("/products", { scroll: false });
  const hasFilter = !!(activeCategory || activeConcern);

  const concern = concerns.find((c) => c.slug === activeConcern);
  const category = categories.find((c) => c.slug === activeCategory);

  return (
    <section className="bg-paper">
      <div className="container-bleed pt-8 pb-20 lg:pt-12 lg:pb-28">
        <div className="grid grid-cols-12 gap-x-8 gap-y-8">
          {/* Sidebar (desktop) */}
          <aside className="hidden lg:col-span-3 lg:block lg:sticky lg:top-28 lg:self-start xl:pr-6">
            <FilterList
              legend={id ? "Kulit kamu lagi kenapa?" : "What is your skin doing?"}
              items={concernOptions}
              value={activeConcern}
              onChange={toggleConcern}
            />
            <FilterList
              legend={id ? "Jenis produk" : "Product type"}
              items={categoryOptions}
              value={activeCategory}
              onChange={toggleCategory}
              className="mt-10"
            />
          </aside>

          <div className="col-span-12 lg:col-span-9">
            {/* Mobile filters: concerns wrap (all visible), types scroll in one row */}
            <div className="lg:hidden">
              <p className="eyebrow mb-3 text-ink-soft">{id ? "Kulit kamu lagi kenapa?" : "What is your skin doing?"}</p>
              <div className="flex flex-wrap gap-2">
                {concernOptions.map((o) => (
                  <Pill key={o.slug} option={o} active={activeConcern === o.slug} onClick={() => toggleConcern(o.slug)} />
                ))}
              </div>
              <p className="eyebrow mb-3 mt-6 text-ink-soft">{id ? "Jenis produk" : "Product type"}</p>
              <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 scrollbar-hide sm:mx-0 sm:flex-wrap sm:px-0">
                {categoryOptions.map((o) => (
                  <Pill key={o.slug} option={o} active={activeCategory === o.slug} onClick={() => toggleCategory(o.slug)} />
                ))}
              </div>
            </div>

            {/* Toolbar: result count, removable active filters, sort */}
            <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-3 border-b border-line pb-4 lg:mt-0">
              <p className="text-sm text-ink tabular-nums" aria-live="polite">
                {t.product.results(filtered.length)}
              </p>
              {hasFilter && (
                <ul className="flex flex-wrap items-center gap-2">
                  {concern && (
                    <ActiveTag label={concern.name[locale]} onRemove={() => setParam("concern", null)} removeLabel={id ? "Hapus filter" : "Remove filter"} />
                  )}
                  {category && (
                    <ActiveTag label={category.name[locale]} onRemove={() => setParam("category", null)} removeLabel={id ? "Hapus filter" : "Remove filter"} />
                  )}
                  {concern && category && (
                    <li>
                      <button type="button" onClick={clearAll} className="tap text-xs text-ink-soft link-underline hover:text-brand">
                        {t.product.clear}
                      </button>
                    </li>
                  )}
                </ul>
              )}
              <label className="relative ml-auto">
                <span className="sr-only">{t.product.sort}</span>
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value as SortKey)}
                  className="h-10 appearance-none rounded-full border border-line bg-paper pl-4 pr-9 text-sm text-ink outline-none transition-colors hover:border-ink/30 focus-visible:border-brand"
                >
                  <option value="popular">{t.product.sortOptions.popular}</option>
                  <option value="newest">{t.product.sortOptions.newest}</option>
                  <option value="priceAsc">{t.product.sortOptions.priceAsc}</option>
                  <option value="priceDesc">{t.product.sortOptions.priceDesc}</option>
                </select>
                <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-soft" aria-hidden />
              </label>
            </div>

            {/* What the active concern means, in one line */}
            {concern && (
              <div className="mt-6 flex items-start gap-3 rounded-2xl bg-brand-tint px-4 py-3.5 text-sm text-ink sm:px-5">
                {(() => {
                  const Icon = concernIcon(concern.icon);
                  return <Icon className="mt-0.5 h-4 w-4 shrink-0 text-brand" aria-hidden />;
                })()}
                <p className="pretty">
                  <span className="font-medium">{concern.name[locale]}.</span>{" "}
                  <span className="text-ink-muted">{concern.short[locale]}</span>
                </p>
              </div>
            )}

            {filtered.length === 0 ? (
              <div className="py-24 text-center">
                <p className="mx-auto max-w-md font-display text-2xl text-ink-muted balance">{t.product.empty}</p>
                <button
                  type="button"
                  onClick={clearAll}
                  className="mt-6 inline-flex h-11 items-center gap-1.5 rounded-full border border-ink/15 px-5 text-sm text-ink transition-colors hover:border-brand hover:bg-brand hover:text-paper"
                >
                  {id ? "Lihat semua produk" : "See all products"}
                </button>
              </div>
            ) : (
              <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 md:grid-cols-3 lg:gap-y-14">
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

function FilterList({
  legend,
  items,
  value,
  onChange,
  className,
}: {
  legend: string;
  items: Option[];
  value: string;
  onChange: (slug: string) => void;
  className?: string;
}) {
  return (
    <fieldset className={className}>
      <legend className="eyebrow mb-3 text-ink-soft">{legend}</legend>
      <ul className="-mx-3 space-y-0.5">
        {items.map((it) => {
          const Icon = it.icon;
          const on = value === it.slug;
          const empty = it.count === 0 && !on;
          return (
            <li key={it.slug}>
              <button
                type="button"
                aria-pressed={on}
                disabled={empty}
                onClick={() => onChange(it.slug)}
                className={cn(
                  "flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-sm transition-colors duration-200",
                  on
                    ? "bg-brand text-paper"
                    : empty
                      ? "cursor-not-allowed text-ink-soft/60"
                      : "text-ink hover:bg-brand-tint",
                )}
              >
                {Icon && <Icon aria-hidden className={cn("h-4 w-4 shrink-0", on ? "text-paper" : "text-brand")} />}
                <span className="flex-1">{it.label}</span>
                {on ? (
                  <X aria-hidden className="h-3.5 w-3.5" />
                ) : (
                  <span className="text-xs tabular-nums text-ink-soft">{it.count}</span>
                )}
              </button>
            </li>
          );
        })}
      </ul>
    </fieldset>
  );
}

function Pill({ option, active, onClick }: { option: Option; active: boolean; onClick: () => void }) {
  const Icon = option.icon;
  const empty = option.count === 0 && !active;
  return (
    <button
      type="button"
      aria-pressed={active}
      disabled={empty}
      onClick={onClick}
      className={cn(
        "inline-flex h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-full border px-4 text-sm transition-colors duration-200",
        active
          ? "border-brand bg-brand text-paper"
          : empty
            ? "border-line text-ink-soft/60"
            : "border-line bg-paper text-ink hover:border-brand",
      )}
    >
      {Icon && <Icon aria-hidden className={cn("h-4 w-4", active ? "text-paper" : "text-brand")} />}
      {option.label}
      {active ? (
        <X aria-hidden className="h-3.5 w-3.5" />
      ) : (
        <span className="text-xs tabular-nums text-ink-soft">{option.count}</span>
      )}
    </button>
  );
}

function ActiveTag({ label, onRemove, removeLabel }: { label: string; onRemove: () => void; removeLabel: string }) {
  return (
    <li>
      <button
        type="button"
        onClick={onRemove}
        aria-label={`${removeLabel}: ${label}`}
        className="inline-flex h-8 items-center gap-1.5 rounded-full bg-ink/[0.06] pl-3 pr-2 text-xs font-medium text-ink transition-colors hover:bg-brand hover:text-paper"
      >
        {label}
        <X className="h-3 w-3" aria-hidden />
      </button>
    </li>
  );
}
