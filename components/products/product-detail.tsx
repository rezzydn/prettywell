"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { useRouter } from "next/navigation";
import {
  BadgeCheck,
  ChevronRight,
  Minus,
  Plus,
  RotateCcw,
  ShoppingBag,
  Star,
  Truck,
} from "lucide-react";
import { useCart } from "@/lib/cart";
import { useLocale } from "@/lib/locale-provider";
import { formatIDR, cn } from "@/lib/utils";
import type { Category, Concern, Product } from "@/lib/data";
import { concernIcon } from "@/lib/concern-icons";
import { keyIngredients } from "@/lib/ingredients";
import { ProductCard } from "@/components/products/product-card";
import { Reveal } from "@/components/common/scroll-reveal";
import { ParallaxImage } from "@/components/common/parallax";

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
  const id = locale === "id";
  const router = useRouter();
  const tabsId = useId();
  const actives = keyIngredients(product.ingredients, 4);
  const assurance = [
    { icon: Truck, ...t.home.assurance.items[0] },
    { icon: BadgeCheck, ...t.home.assurance.items[1] },
    { icon: RotateCcw, ...t.home.assurance.items[4] },
  ].filter((a) => a.title);
  const add = useCart((s) => s.add);
  const setOpen = useCart((s) => s.setOpen);
  const [qty, setQty] = useState(1);
  const [imgIdx, setImgIdx] = useState(0);
  const [tab, setTab] = useState<"about" | "ingredients" | "howto">("about");

  const addLine = (openDrawer = true) => {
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
    if (openDrawer) setOpen(true);
  };

  return (
    <>
      <section className="bg-paper">
        <div className="container-bleed pt-8 pb-16 lg:pb-24">
          {/* Breadcrumb */}
          <nav aria-label="Breadcrumb" className="mb-8">
            <ol className="flex items-center gap-1.5 text-sm text-ink-soft">
              <li>
                <Link href="/products" className="tap hover:text-brand">
                  {t.nav.products}
                </Link>
              </li>
              {category && (
                <li className="flex items-center gap-1.5">
                  <ChevronRight className="h-3 w-3" aria-hidden />
                  <Link
                    href={`/products?category=${category.slug}`}
                    className="tap hover:text-brand"
                  >
                    {category.name[locale]}
                  </Link>
                </li>
              )}
              <li className="flex min-w-0 items-center gap-1.5">
                <ChevronRight className="h-3 w-3 shrink-0" aria-hidden />
                <span
                  aria-current="page"
                  className="text-ink truncate max-w-[24ch]"
                >
                  {product.name}
                </span>
              </li>
            </ol>
          </nav>

          <div className="grid grid-cols-12 gap-x-6 gap-y-10">
            {/* Gallery */}
            <div className="col-span-12 lg:col-span-7">
              <div className="grid grid-cols-12 gap-3">
                <div className="hidden sm:flex sm:col-span-2 flex-col gap-3">
                  {product.images.map((src, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setImgIdx(i)}
                      aria-label={`${id ? "Foto" : "Photo"} ${i + 1}`}
                      aria-pressed={imgIdx === i}
                      className={cn(
                        "aspect-square overflow-hidden border-2 transition-colors",
                        imgIdx === i
                          ? "border-brand"
                          : "border-transparent hover:border-line",
                      )}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={src}
                        alt=""
                        className="h-full w-full object-contain"
                      />
                    </button>
                  ))}
                </div>
                <div className="col-span-12 sm:col-span-10">
                  <ParallaxImage
                    key={product.images[imgIdx]}
                    src={product.images[imgIdx]}
                    alt={product.name}
                    className="aspect-square bg-bone"
                    fit="contain"
                  />
                </div>
              </div>
            </div>

            {/* Info */}
            <div className="col-span-12 lg:col-span-5 lg:pl-8 lg:sticky lg:top-28 lg:self-start">
              {category && (
                <div className="eyebrow text-brand">
                  {category.name[locale]}
                </div>
              )}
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
                        i < Math.round(product.rating)
                          ? "fill-current text-brand"
                          : "text-ink-soft",
                      )}
                    />
                  ))}
                </div>
                <span className="tabular-nums">
                  {product.rating.toLocaleString(id ? "id-ID" : "en-US", {
                    minimumFractionDigits: 1,
                    maximumFractionDigits: 1,
                  })}
                </span>
                <span className="text-ink-soft">·</span>
                <span className="text-ink-soft">
                  {product.reviewCount} {t.product.review.toLowerCase()}
                </span>
              </div>

              <p className="mt-5 text-base text-ink-muted leading-relaxed pretty">
                {product.shortDesc[locale]}
              </p>

              {(concerns.length > 0 || actives.length > 0) && (
                <dl className="mt-6 space-y-4 text-sm">
                  {concerns.length > 0 && (
                    <div>
                      <dt className="text-ink-soft">
                        {id ? "Cocok untuk" : "Good for"}
                      </dt>
                      <dd className="mt-2 flex flex-wrap gap-2">
                        {concerns.map((c) => {
                          const Icon = concernIcon(c.icon);
                          return (
                            <Link
                              key={c.slug}
                              href={`/products?concern=${c.slug}`}
                              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line px-3.5 text-ink hover:border-brand hover:text-brand transition-colors"
                            >
                              <Icon
                                className="h-3.5 w-3.5 text-brand"
                                aria-hidden
                              />
                              {c.name[locale]}
                            </Link>
                          );
                        })}
                      </dd>
                    </div>
                  )}
                  {actives.length > 0 && (
                    <div>
                      <dt className="text-ink-soft">
                        {t.home.range.keyIngredients}
                      </dt>
                      <dd className="mt-2 flex flex-wrap gap-2">
                        {actives.map((a) => (
                          <span
                            key={a}
                            className="inline-flex h-9 items-center rounded-full bg-brand-tint px-3.5 text-ink"
                          >
                            {a}
                          </span>
                        ))}
                      </dd>
                    </div>
                  )}
                </dl>
              )}

              <div className="mt-7 flex items-end gap-4">
                <div>
                  <div className="text-eyebrow text-ink-soft">
                    {product.size}
                  </div>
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

              {product.stock !== null &&
                product.stock > 0 &&
                product.stock <= 5 && (
                  <p className="mt-5 text-sm text-brand">
                    {id
                      ? `Tinggal ${product.stock} lagi.`
                      : `Only ${product.stock} left.`}
                  </p>
                )}

              {product.stock === 0 ? (
                <div className="mt-7 border border-line bg-bone/40 px-5 py-4">
                  <p className="font-medium">
                    {id ? "Stok sedang habis." : "Sold out for now."}
                  </p>
                  <p className="mt-1 text-sm text-ink-muted">
                    {id
                      ? "Tanya kapan restock lewat WhatsApp, atau cek marketplace kami."
                      : "Ask us on WhatsApp when it's back, or check our marketplace stores."}
                  </p>
                  <a
                    href="https://wa.me/62811354488"
                    target="_blank"
                    rel="noreferrer noopener"
                    className="mt-3 inline-flex h-11 items-center text-sm font-medium text-brand link-underline"
                  >
                    {id ? "Tanya restock" : "Ask about restock"}
                  </a>
                </div>
              ) : (
                <>
                  <div className="mt-7 flex items-stretch gap-3">
                    <div className="inline-flex items-center border border-line">
                      <button
                        className="h-12 w-12 inline-flex items-center justify-center text-ink-muted hover:text-ink hover:bg-bone transition-colors"
                        type="button"
                        onClick={() => setQty((q) => Math.max(1, q - 1))}
                        disabled={qty <= 1}
                        aria-label={id ? "Kurangi jumlah" : "Decrease quantity"}
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span
                        className="w-12 text-center text-sm tabular-nums"
                        aria-live="polite"
                      >
                        <span className="sr-only">
                          {id ? "Jumlah" : "Quantity"}{" "}
                        </span>
                        {qty}
                      </span>
                      <button
                        className="h-12 w-12 inline-flex items-center justify-center text-ink-muted hover:text-ink hover:bg-bone transition-colors"
                        type="button"
                        onClick={() =>
                          setQty((q) =>
                            Math.min(product.stock ?? 99, 99, q + 1),
                          )
                        }
                        aria-label={id ? "Tambah jumlah" : "Increase quantity"}
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => addLine()}
                      className="flex-1 h-12 inline-flex items-center justify-center gap-2 bg-brand text-paper hover:bg-brand-ink transition-colors text-sm font-medium"
                    >
                      <ShoppingBag className="h-4 w-4" />
                      {t.product.addToCart}
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      addLine(false);
                      router.push("/checkout");
                    }}
                    className="mt-3 w-full h-12 border border-ink/15 text-ink hover:bg-ink hover:text-paper transition-colors text-sm font-medium"
                  >
                    {t.product.buyNow}
                  </button>
                </>
              )}

              <ul className="mt-6 space-y-2.5 text-sm text-ink-muted">
                {assurance.map(({ icon: Icon, title, body }) => (
                  <li key={title} className="flex gap-2.5">
                    <Icon
                      className="mt-0.5 h-4 w-4 shrink-0 text-brand"
                      aria-hidden
                    />
                    <span>
                      <span className="text-ink font-medium">{title}.</span>{" "}
                      {body}
                    </span>
                  </li>
                ))}
              </ul>

              {/* Tabs */}
              <div className="mt-10 border-t border-line">
                <div
                  role="tablist"
                  aria-label={product.name}
                  className="flex gap-6 mt-4"
                >
                  {(["about", "ingredients", "howto"] as const).map((k) => (
                    <button
                      key={k}
                      type="button"
                      role="tab"
                      id={`${tabsId}-${k}`}
                      aria-selected={tab === k}
                      aria-controls={`${tabsId}-panel`}
                      tabIndex={tab === k ? 0 : -1}
                      onKeyDown={(e) => {
                        const order = [
                          "about",
                          "ingredients",
                          "howto",
                        ] as const;
                        const step =
                          e.key === "ArrowRight"
                            ? 1
                            : e.key === "ArrowLeft"
                              ? -1
                              : 0;
                        if (!step) return;
                        e.preventDefault();
                        const next =
                          order[
                            (order.indexOf(k) + step + order.length) %
                              order.length
                          ];
                        setTab(next);
                        document.getElementById(`${tabsId}-${next}`)?.focus();
                      }}
                      onClick={() => setTab(k)}
                      className={cn(
                        "min-h-11 text-sm border-b-2 -mb-px transition-colors",
                        tab === k
                          ? "text-ink border-ink"
                          : "text-ink-soft border-transparent hover:text-ink",
                      )}
                    >
                      {k === "about"
                        ? locale === "id"
                          ? "Tentang"
                          : "About"
                        : k === "ingredients"
                          ? t.product.ingredients
                          : t.product.howto}
                    </button>
                  ))}
                </div>
                <div
                  role="tabpanel"
                  id={`${tabsId}-panel`}
                  aria-labelledby={`${tabsId}-${tab}`}
                  tabIndex={0}
                  className="mt-5 text-sm text-ink-muted leading-relaxed pretty min-h-[5rem]"
                >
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
