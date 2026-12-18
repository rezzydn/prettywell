"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  BadgeCheck,
  Check,
  ChevronRight,
  Minus,
  Plus,
  RotateCcw,
  ShoppingBag,
  Star,
  Truck,
} from "lucide-react";
import { lineKey, useCart } from "@/lib/cart";
import { useLocale } from "@/lib/locale-provider";
import { useSiteContact } from "@/components/common/site-contact";
import { waLink } from "@/lib/site-chrome";
import { formatIDR, cn } from "@/lib/utils";
import type { Category, Concern, Product } from "@/lib/data";
import { concernIcon } from "@/lib/concern-icons";
import { keyIngredients } from "@/lib/ingredients";
import { ProductCard } from "@/components/products/product-card";
import { Reveal } from "@/components/common/scroll-reveal";

export function ProductDetail({
  product,
  related,
  category,
  concerns,
}: {
  product: Product;
  related: Product[];
  category: Category | null;
  concerns: Concern[];
}) {
  const { t, locale } = useLocale();
  const { whatsapp } = useSiteContact();
  const id = locale === "id";
  const nf = id ? "id-ID" : "en-US";
  const router = useRouter();
  const uid = useId();
  const actives = keyIngredients(product.ingredients, 4);
  const assurance = [
    { icon: Truck, ...t.home.assurance.items[0] },
    { icon: BadgeCheck, ...t.home.assurance.items[1] },
    { icon: RotateCcw, ...t.home.assurance.items[4] },
  ].filter((a) => a.title);
  const add = useCart((s) => s.add);
  const setOpen = useCart((s) => s.setOpen);
  const [qty, setQty] = useState(1);

  // Variants (sizes, shades). Preselect the one the lead photo shows, else the first in stock,
  // so the price on screen always belongs to something the shopper can buy.
  const variants = product.variants;
  const hasVariants = variants.length > 0;
  const [variantId, setVariantId] = useState<string | null>(() => {
    const inStock = variants.filter((v) => v.stock !== 0);
    return (inStock.find((v) => v.image && v.image === product.images[0]) ?? inStock[0])?.id ?? null;
  });
  const [needVariant, setNeedVariant] = useState(false);
  const pickerRef = useRef<HTMLFieldSetElement>(null);
  const variant = variants.find((v) => v.id === variantId) ?? null;
  const variantPrices = variants.map((v) => v.price ?? product.price);
  const pricesDiffer = new Set(variantPrices).size > 1;

  // Gallery: product photos plus any variant photo not already in it.
  const images = [
    ...product.images,
    ...variants.flatMap((v) => (v.image ? [v.image] : [])),
  ].filter((src, i, all) => all.indexOf(src) === i);
  const [imgIdx, setImgIdx] = useState(() =>
    Math.max(0, variant?.image ? images.indexOf(variant.image) : 0),
  );
  const trackRef = useRef<HTMLDivElement>(null);
  const showImage = (i: number, smooth = true) => {
    setImgIdx(i);
    const track = trackRef.current;
    if (!track) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    track.scrollTo({ left: i * track.clientWidth, behavior: smooth && !reduce ? "smooth" : "auto" });
  };
  const onTrackScroll = () => {
    const track = trackRef.current;
    if (!track) return;
    const i = Math.round(track.scrollLeft / track.clientWidth);
    if (i !== imgIdx) setImgIdx(i);
  };

  const price = variant?.price ?? product.price;
  const comparePrice = variant
    ? variant.price != null
      ? variant.comparePrice
      : (variant.comparePrice ?? product.comparePrice)
    : product.comparePrice;
  const stock = hasVariants
    ? variant
      ? variant.stock
      : variants.every((v) => v.stock === 0)
        ? 0
        : null
    : product.stock;
  const saving = comparePrice != null && comparePrice > price ? Math.round(((comparePrice - price) / comparePrice) * 100) : 0;

  const pickVariant = (vid: string) => {
    const v = variants.find((x) => x.id === vid);
    setVariantId(vid);
    setNeedVariant(false);
    if (v?.stock != null) setQty((q) => Math.max(1, Math.min(q, v.stock!)));
    if (v?.image) showImage(Math.max(0, images.indexOf(v.image)));
  };

  /** Adds the current selection; returns false when a variant still has to be picked. */
  const addLine = (openDrawer = true) => {
    if (hasVariants && !variant) {
      setNeedVariant(true);
      pickerRef.current?.scrollIntoView({ block: "center", behavior: "smooth" });
      pickerRef.current?.querySelector<HTMLButtonElement>("button:not(:disabled)")?.focus({ preventScroll: true });
      return false;
    }
    add(
      {
        id: lineKey(product.id, variant?.id),
        slug: product.slug,
        name: product.name,
        price,
        image: variant?.image ?? product.images[0],
        size: product.size,
        variantName: variant?.name,
      },
      qty,
    );
    if (openDrawer) setOpen(true);
    return true;
  };

  // Phone buy bar: shown once the main buttons scroll out above the viewport, hidden over the footer.
  const ctaRef = useRef<HTMLDivElement>(null);
  const [ctaGone, setCtaGone] = useState(false);
  const [footerIn, setFooterIn] = useState(false);
  useEffect(() => {
    const cta = ctaRef.current;
    const footer = document.querySelector("footer");
    const obs = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.target === cta) setCtaGone(!e.isIntersecting && e.boundingClientRect.top < 0);
        else setFooterIn(e.isIntersecting);
      }
    });
    if (cta) obs.observe(cta);
    if (footer) obs.observe(footer);
    return () => obs.disconnect();
  }, []);
  const showBar = ctaGone && !footerIn && stock !== 0;

  const ratingText = product.rating.toLocaleString(nf, { minimumFractionDigits: 1, maximumFractionDigits: 1 });

  const details = [
    { key: "about", title: id ? "Tentang produk" : "About", body: product.description[locale] },
    { key: "howto", title: t.product.howto, body: product.howto[locale] },
    { key: "ingredients", title: t.product.ingredients, body: product.ingredients },
  ].filter((d) => d.body.trim() !== "");

  return (
    <>
      <section className="bg-paper">
        <div className="container-bleed pt-6 pb-16 lg:pt-8 lg:pb-24">
          {/* Breadcrumb */}
          <nav aria-label="Breadcrumb" className="mb-6 lg:mb-8">
            <ol className="flex items-center gap-1.5 text-sm text-ink-soft">
              <li>
                <Link href="/products" className="tap hover:text-brand">
                  {t.nav.products}
                </Link>
              </li>
              {category && (
                <li className="flex items-center gap-1.5">
                  <ChevronRight className="h-3 w-3" aria-hidden />
                  <Link href={`/products?category=${category.slug}`} className="tap hover:text-brand">
                    {category.name[locale]}
                  </Link>
                </li>
              )}
              <li className="flex min-w-0 items-center gap-1.5">
                <ChevronRight className="h-3 w-3 shrink-0" aria-hidden />
                <span aria-current="page" className="max-w-[24ch] truncate text-ink">
                  {product.name}
                </span>
              </li>
            </ol>
          </nav>

          <div className="grid grid-cols-1 gap-x-12 gap-y-10 lg:grid-cols-12 xl:gap-x-16">
            {/* Gallery: swipeable track; thumbnails below on larger screens */}
            <div className="lg:col-span-7">
              <div className="relative">
                <div
                  ref={trackRef}
                  onScroll={onTrackScroll}
                  className="-mx-5 flex snap-x snap-mandatory overflow-x-auto scrollbar-hide sm:mx-0 sm:rounded-2xl"
                  aria-roledescription={id ? "galeri" : "gallery"}
                  aria-label={product.name}
                >
                  {images.map((src, i) => (
                    <div key={src} className="aspect-square w-full shrink-0 snap-center bg-bone">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={src}
                        alt={i === 0 ? product.name : ""}
                        loading={i === 0 ? "eager" : "lazy"}
                        fetchPriority={i === 0 ? "high" : undefined}
                        className="h-full w-full object-contain"
                        draggable={false}
                      />
                    </div>
                  ))}
                </div>
                {images.length > 1 && (
                  <span className="pointer-events-none absolute bottom-3 right-3 rounded-full bg-ink/75 px-2.5 py-1 text-xs font-medium tabular-nums text-paper sm:hidden">
                    {imgIdx + 1}/{images.length}
                  </span>
                )}
              </div>

              {images.length > 1 && (
                <div className="mt-3 hidden gap-2 sm:flex sm:flex-wrap">
                  {images.map((src, i) => (
                    <button
                      key={src}
                      type="button"
                      onClick={() => showImage(i)}
                      aria-label={`${id ? "Foto" : "Photo"} ${i + 1}`}
                      aria-pressed={imgIdx === i}
                      className={cn(
                        "h-16 w-16 overflow-hidden rounded-xl bg-bone ring-offset-2 ring-offset-paper transition-shadow lg:h-[72px] lg:w-[72px]",
                        imgIdx === i ? "ring-2 ring-brand" : "opacity-80 hover:opacity-100 hover:ring-1 hover:ring-line",
                      )}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={src} alt="" className="h-full w-full object-contain" />
                    </button>
                  ))}
                </div>
              )}

              {/* Details: readable sections on desktop, below the buy box on phone */}
              <div className="mt-14 hidden lg:block">
                <Details details={details} />
              </div>
            </div>

            {/* Buy box */}
            <div className="lg:col-span-5 lg:sticky lg:top-28 lg:self-start">
              {category && <div className="eyebrow text-brand">{category.name[locale]}</div>}
              <h1 className="mt-3 font-display text-[2.25rem] leading-[1.05] tracking-tight balance md:text-5xl">
                {product.name}
              </h1>

              {product.reviewCount > 0 && (
                <div className="mt-3 flex items-center gap-2 text-sm">
                  <span className="flex items-center gap-0.5" aria-hidden>
                    {[0, 1, 2, 3, 4].map((i) => (
                      <Star
                        key={i}
                        className={cn("h-3.5 w-3.5 text-brand", i < Math.round(product.rating) ? "fill-current" : "fill-transparent")}
                      />
                    ))}
                  </span>
                  <span className="font-medium tabular-nums">
                    <span className="sr-only">Rating </span>
                    {ratingText}
                  </span>
                  <span className="text-ink-soft tabular-nums">
                    {id ? "dari" : "from"} {product.reviewCount.toLocaleString(nf)} {t.product.review.toLowerCase()}
                  </span>
                </div>
              )}

              {/* Price */}
              <div className="mt-6 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span className="font-display text-4xl tabular-nums">{formatIDR(price)}</span>
                {saving > 0 && (
                  <>
                    <s className="text-sm tabular-nums text-ink-soft">{formatIDR(comparePrice!)}</s>
                    <span className="rounded-full bg-brand px-2 py-0.5 text-xs font-medium text-paper">
                      {id ? "Hemat" : "Save"} {saving}%
                    </span>
                  </>
                )}
              </div>
              <p className="mt-1 text-sm text-ink-soft">{variant ? variant.name : product.size}</p>

              <p className="mt-5 text-base leading-relaxed text-ink-muted pretty">{product.shortDesc[locale]}</p>

              {/* Variant picker */}
              {hasVariants && (
                <fieldset
                  ref={pickerRef}
                  className="mt-7"
                  aria-describedby={needVariant ? `${uid}-need` : undefined}
                >
                  <legend className="text-sm">
                    <span className="font-medium text-ink">{product.optionName[locale]}</span>
                    {variant && <span className="ml-2 text-ink-soft">{variant.name}</span>}
                  </legend>
                  <div className={cn("mt-3 grid gap-2", pricesDiffer && variants.length > 2 ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-2")}>
                    {variants.map((v, i) => {
                      const soldOut = v.stock === 0;
                      const selected = v.id === variantId;
                      return (
                        <button
                          key={v.id}
                          type="button"
                          onClick={() => pickVariant(v.id)}
                          disabled={soldOut}
                          aria-pressed={selected}
                          className={cn(
                            "relative flex min-h-14 items-center gap-3 rounded-xl border p-1.5 pr-3 text-left text-sm transition-colors duration-200",
                            !v.image && "pl-3.5",
                            selected
                              ? "border-brand bg-brand-tint text-ink shadow-[inset_0_0_0_1px_var(--brand)]"
                              : "border-line bg-paper text-ink hover:border-brand/50",
                            soldOut && "cursor-not-allowed opacity-55 hover:border-line",
                          )}
                        >
                          {v.image && (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={v.image} alt="" className="h-11 w-11 shrink-0 rounded-lg bg-bone object-contain" />
                          )}
                          <span className="min-w-0 flex-1">
                            <span className={cn("block leading-snug", selected && "font-medium", soldOut && "line-through")}>
                              {v.name}
                            </span>
                            {(pricesDiffer || soldOut) && (
                              <span className="block text-xs tabular-nums text-ink-soft">
                                {soldOut ? (id ? "Habis" : "Sold out") : formatIDR(variantPrices[i])}
                              </span>
                            )}
                          </span>
                          {selected && (
                            <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand text-paper">
                              <Check className="h-3 w-3" strokeWidth={3} aria-hidden />
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                  {needVariant && (
                    <p id={`${uid}-need`} role="alert" className="mt-3 text-sm text-brand">
                      {id
                        ? `Pilih ${product.optionName.id.toLowerCase()} dulu.`
                        : `Choose a ${product.optionName.en.toLowerCase()} first.`}
                    </p>
                  )}
                </fieldset>
              )}

              {stock !== null && stock > 0 && stock <= 5 && (
                <p className="mt-5 text-sm font-medium text-brand">
                  {id ? `Tinggal ${stock} lagi.` : `Only ${stock} left.`}
                </p>
              )}

              {/* Buy */}
              {stock === 0 ? (
                <div className="mt-7 rounded-2xl border border-line bg-bone/40 px-5 py-4">
                  <p className="font-medium">{id ? "Stok sedang habis." : "Sold out for now."}</p>
                  <p className="mt-1 text-sm text-ink-muted">
                    {id
                      ? "Tanya kapan restock lewat WhatsApp, atau cek marketplace kami."
                      : "Ask us on WhatsApp when it's back, or check our marketplace stores."}
                  </p>
                  <a
                    href={waLink(whatsapp)}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="mt-3 inline-flex h-11 items-center text-sm font-medium text-brand link-underline"
                  >
                    {id ? "Tanya restock" : "Ask about restock"}
                  </a>
                </div>
              ) : (
                <div ref={ctaRef} className="mt-7">
                  <div className="flex items-stretch gap-3">
                    <div className="inline-flex items-center rounded-full border border-line">
                      <button
                        type="button"
                        className="inline-flex h-12 w-11 items-center justify-center rounded-l-full text-ink-muted transition-colors hover:text-ink disabled:opacity-40"
                        onClick={() => setQty((q) => Math.max(1, q - 1))}
                        disabled={qty <= 1}
                        aria-label={id ? "Kurangi jumlah" : "Decrease quantity"}
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-8 text-center text-sm font-medium tabular-nums" aria-live="polite">
                        <span className="sr-only">{id ? "Jumlah" : "Quantity"} </span>
                        {qty}
                      </span>
                      <button
                        type="button"
                        className="inline-flex h-12 w-11 items-center justify-center rounded-r-full text-ink-muted transition-colors hover:text-ink disabled:opacity-40"
                        onClick={() => setQty((q) => Math.min(stock ?? 99, 99, q + 1))}
                        disabled={qty >= Math.min(stock ?? 99, 99)}
                        aria-label={id ? "Tambah jumlah" : "Increase quantity"}
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => addLine()}
                      className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-brand text-sm font-medium text-paper transition-colors duration-200 hover:bg-brand-ink"
                    >
                      <ShoppingBag className="h-4 w-4" aria-hidden />
                      {t.product.addToCart}
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (addLine(false)) router.push("/checkout");
                    }}
                    className="mt-3 h-12 w-full rounded-full border border-ink/15 text-sm font-medium text-ink transition-colors duration-200 hover:border-ink hover:bg-ink hover:text-paper"
                  >
                    {t.product.buyNow}
                  </button>
                </div>
              )}

              <ul className="mt-6 space-y-2.5 text-sm text-ink-muted">
                {assurance.map(({ icon: Icon, title, body }) => (
                  <li key={title} className="flex gap-2.5">
                    <Icon className="mt-0.5 h-4 w-4 shrink-0 text-brand" aria-hidden />
                    <span>
                      <span className="font-medium text-ink">{title}.</span> {body}
                    </span>
                  </li>
                ))}
              </ul>

              {(concerns.length > 0 || actives.length > 0) && (
                <dl className="mt-8 space-y-5 border-t border-line pt-6 text-sm">
                  {concerns.length > 0 && (
                    <div>
                      <dt className="text-ink-soft">{id ? "Cocok untuk" : "Good for"}</dt>
                      <dd className="mt-2 flex flex-wrap gap-2">
                        {concerns.map((c) => {
                          const Icon = concernIcon(c.icon);
                          return (
                            <Link
                              key={c.slug}
                              href={`/products?concern=${c.slug}`}
                              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line px-3.5 text-ink transition-colors hover:border-brand hover:text-brand"
                            >
                              <Icon className="h-3.5 w-3.5 text-brand" aria-hidden />
                              {c.name[locale]}
                            </Link>
                          );
                        })}
                      </dd>
                    </div>
                  )}
                  {actives.length > 0 && (
                    <div>
                      <dt className="text-ink-soft">{t.home.range.keyIngredients}</dt>
                      <dd className="mt-2 flex flex-wrap gap-2">
                        {actives.map((a) => (
                          <span key={a} className="inline-flex h-9 items-center rounded-full bg-brand-tint px-3.5 text-ink">
                            {a}
                          </span>
                        ))}
                      </dd>
                    </div>
                  )}
                </dl>
              )}

              <div className="mt-10 lg:hidden">
                <Details details={details} />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Related */}
      {related.length > 0 && (
        <section className="border-y border-line bg-bone/40">
          <div className="container-bleed py-16 lg:py-20">
            <Reveal className="mb-10 max-w-xl">
              <h2 className="font-display text-3xl tracking-tight md:text-4xl">{t.product.related}</h2>
            </Reveal>
            <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 md:grid-cols-4">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} variant="minimal" />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Phone buy bar */}
      <div
        aria-hidden={!showBar}
        inert={!showBar ? true : undefined}
        className={cn(
          "fixed inset-x-0 bottom-0 z-40 border-t border-line bg-paper/95 px-5 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur transition-transform duration-300 ease-out-quart lg:hidden",
          showBar ? "translate-y-0" : "translate-y-full",
        )}
      >
        <div className="flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={variant?.image ?? product.images[0]}
            alt=""
            className="h-11 w-11 shrink-0 rounded-lg bg-bone object-contain"
          />
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs text-ink-soft">{variant?.name ?? product.name}</p>
            <p className="text-sm font-medium tabular-nums">{formatIDR(price)}</p>
          </div>
          <button
            type="button"
            onClick={() => addLine()}
            className="inline-flex h-11 items-center gap-1.5 rounded-full bg-brand px-5 text-sm font-medium text-paper transition-colors hover:bg-brand-ink"
          >
            <Plus className="h-4 w-4" aria-hidden />
            {id ? "Keranjang" : "Add to cart"}
          </button>
        </div>
      </div>
    </>
  );
}

/** About / how to use / ingredients as plain, readable sections. The long INCI list collapses. */
function Details({ details }: { details: { key: string; title: string; body: string }[] }) {
  return (
    <div className="divide-y divide-line border-y border-line">
      {details.map((d) =>
        d.key === "ingredients" ? (
          <details key={d.key} className="group py-5">
            <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 font-display text-xl text-ink [&::-webkit-details-marker]:hidden">
              {d.title}
              <Plus className="h-4 w-4 shrink-0 text-ink-soft transition-transform duration-300 group-open:rotate-45" aria-hidden />
            </summary>
            <p className="mt-2 max-w-prose text-sm leading-relaxed text-ink-muted">{d.body}</p>
          </details>
        ) : (
          <section key={d.key} className="py-5">
            <h2 className="font-display text-xl text-ink">{d.title}</h2>
            <p className="mt-2 max-w-prose text-[15px] leading-relaxed text-ink-muted pretty">{d.body}</p>
          </section>
        ),
      )}
    </div>
  );
}
