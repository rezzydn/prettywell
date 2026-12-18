"use client";

import Link from "next/link";
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { ArrowRight } from "lucide-react";
import type { Concern, Product } from "@/lib/data";
import { concernIcon } from "@/lib/concern-icons";
import { useLocale } from "@/lib/locale-provider";
import { Reveal } from "@/components/common/scroll-reveal";
import { ProductCard } from "@/components/products/product-card";
import { cn } from "@/lib/utils";
import { useHomeContent } from "@/components/home/home-content-provider";

const MAX_MATCHES = 3;

/** Anchor the hero's concern chips jump to. */
export const FINDER_ID = "cari-sesuai-kulit";
const PICK_EVENT = "pw:pick-concern";

/** Select a concern in the finder (used by the hero chips before they scroll here). */
export function pickConcern(slug: string) {
  window.dispatchEvent(new CustomEvent(PICK_EVENT, { detail: slug }));
}

export function ConcernFinder({ concerns, products }: { concerns: Concern[]; products: Product[] }) {
  const { t, locale } = useLocale();
  const { content, l } = useHomeContent();
  const baseId = useId();
  const [active, setActive] = useState(concerns[0]?.slug ?? "");
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    const onPick = (e: Event) => {
      const slug = (e as CustomEvent<string>).detail;
      if (concerns.some((c) => c.slug === slug)) setActive(slug);
    };
    window.addEventListener(PICK_EVENT, onPick);
    return () => window.removeEventListener(PICK_EVENT, onPick);
  }, [concerns]);

  // Single products first (the clearest answer), then the most reviewed.
  const matchesByConcern = useMemo(() => {
    const map = new Map<string, Product[]>();
    for (const c of concerns) {
      map.set(
        c.slug,
        products
          .filter((p) => p.concerns.includes(c.slug))
          .sort((a, b) => Number(!!a.bundle) - Number(!!b.bundle) || b.reviewCount - a.reviewCount),
      );
    }
    return map;
  }, [concerns, products]);

  if (concerns.length === 0) return null;

  const current = concerns.find((c) => c.slug === active) ?? concerns[0];
  const matches = matchesByConcern.get(current.slug) ?? [];
  const activeIndex = concerns.indexOf(current);

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    const keys: Record<string, number> = {
      ArrowRight: 1,
      ArrowDown: 1,
      ArrowLeft: -1,
      ArrowUp: -1,
    };
    let next: number | null = null;
    if (e.key in keys) next = (activeIndex + keys[e.key] + concerns.length) % concerns.length;
    if (e.key === "Home") next = 0;
    if (e.key === "End") next = concerns.length - 1;
    if (next === null) return;
    e.preventDefault();
    setActive(concerns[next].slug);
    tabRefs.current[next]?.focus();
  };

  const tabId = (slug: string) => `${baseId}-tab-${slug}`;
  const panelId = `${baseId}-panel`;

  return (
    <section id={FINDER_ID} className="relative scroll-mt-20 bg-paper">
      <div className="container-bleed pt-16 pb-16 lg:pt-24 lg:pb-28">
        <div className="grid grid-cols-12 gap-x-4 lg:gap-x-8 gap-y-5 mb-10 lg:mb-14">
          <Reveal className="col-span-12 lg:col-span-6">
            <div className="eyebrow text-brand">{l(content.finder.eyebrow)}</div>
            <h2 className="mt-3 font-display text-4xl md:text-6xl lg:text-7xl tracking-tight leading-[0.98] balance">
              {l(content.finder.title)}
            </h2>
          </Reveal>
          <Reveal className="col-span-12 lg:col-span-5 lg:col-start-8 lg:self-end" delay={0.05}>
            <p className="text-base md:text-lg text-ink-muted leading-relaxed pretty max-w-prose">
              {l(content.finder.subtitle)}
            </p>
          </Reveal>
        </div>

        <div className="grid grid-cols-12 gap-x-4 lg:gap-x-8 gap-y-8">
          {/* Concern picker: chips on mobile, a ruled list on desktop */}
          <div
            role="tablist"
            aria-orientation="vertical"
            aria-label={l(content.finder.title)}
            className="relative col-span-12 lg:col-span-4 min-w-0 flex flex-wrap lg:flex-col lg:flex-nowrap gap-2 lg:gap-0 lg:border-t lg:border-line"
          >
            {concerns.map((c, i) => {
              const Icon = concernIcon(c.icon);
              const selected = c.slug === current.slug;
              return (
                <button
                  key={c.slug}
                  ref={(el) => {
                    tabRefs.current[i] = el;
                  }}
                  id={tabId(c.slug)}
                  role="tab"
                  type="button"
                  aria-selected={selected}
                  aria-controls={panelId}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => setActive(c.slug)}
                  onKeyDown={onKeyDown}
                  className={cn(
                    "group shrink-0 text-left transition-colors duration-300 ease-out-quart",
                    // mobile chip
                    "inline-flex items-center gap-2 rounded-full border h-11 px-4 text-sm",
                    // desktop row
                    "lg:flex lg:items-start lg:gap-4 lg:rounded-none lg:border-0 lg:border-b lg:border-line lg:h-auto lg:px-5 lg:py-5",
                    selected
                      ? "bg-brand text-paper border-brand"
                      : "border-line text-ink hover:bg-brand-tint/60",
                  )}
                >
                  <span
                    className={cn(
                      "hidden lg:block w-6 pt-1 text-eyebrow tabular-nums",
                      selected ? "text-paper/70" : "text-ink-soft",
                    )}
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <Icon
                    className={cn(
                      "h-4 w-4 shrink-0 lg:mt-1.5",
                      selected ? "text-paper" : "text-brand",
                    )}
                    aria-hidden
                  />
                  <span className="lg:flex-1 min-w-0">
                    <span className="block lg:font-display lg:text-2xl lg:leading-tight whitespace-nowrap lg:whitespace-normal">
                      {c.name[locale]}
                    </span>
                    <span
                      className={cn(
                        "hidden text-sm leading-snug pretty",
                        selected ? "lg:block mt-1.5 text-paper/80" : "",
                      )}
                    >
                      {c.short[locale]}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>

          {/* Matching products */}
          <div
            id={panelId}
            role="tabpanel"
            aria-labelledby={tabId(current.slug)}
            tabIndex={0}
            className="col-span-12 lg:col-span-8 min-w-0 focus-visible:outline-offset-8"
          >
            <div key={current.slug} className="animate-fade">
              <div className="flex items-baseline justify-between gap-4 mb-6">
                <p className="text-sm text-ink-muted lg:hidden pretty">{current.short[locale]}</p>
                <p className="hidden lg:block eyebrow text-ink-soft">
                  {t.home.finder.matches(matches.length)}
                </p>
                <Link
                  href={`/products?concern=${current.slug}`}
                  className="hidden sm:inline-flex shrink-0 items-center gap-1.5 text-sm text-ink hover:text-brand link-underline tap"
                >
                  {t.home.finder.seeAll(current.name[locale])}
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
              </div>

              {matches.length === 0 ? (
                <p className="py-16 text-ink-muted">{t.home.finder.empty}</p>
              ) : (
                <ul className="relative flex sm:grid sm:grid-cols-3 gap-4 lg:gap-6 overflow-x-auto sm:overflow-visible snap-x snap-mandatory scroll-px-5 scrollbar-hide -mx-5 px-5 sm:mx-0 sm:px-0 sm:scroll-px-0">
                  {matches.slice(0, MAX_MATCHES).map((p) => (
                    <li key={p.id} className="snap-start shrink-0 w-[64%] sm:w-auto">
                      <ProductCard product={p} variant="minimal" />
                    </li>
                  ))}
                </ul>
              )}

              <Link
                href={`/products?concern=${current.slug}`}
                className="sm:hidden mt-8 inline-flex items-center gap-1.5 text-sm text-ink hover:text-brand link-underline tap"
              >
                {t.home.finder.seeAll(current.name[locale])}
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
