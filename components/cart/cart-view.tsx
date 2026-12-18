"use client";

import Link from "next/link";
import { Minus, Plus, X, ArrowRight } from "lucide-react";
import { useCart } from "@/lib/cart";
import { useLocale } from "@/lib/locale-provider";
import { formatIDR } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/products/page-header";
import { concernIcon } from "@/lib/concern-icons";
import { PromoField, usePromo } from "@/components/cart/promo";
import type { Concern } from "@/lib/data";

export function CartView({ concerns }: { concerns: Concern[] }) {
  const { t, locale } = useLocale();
  const lines = useCart((s) => s.lines);
  const setQty = useCart((s) => s.setQty);
  const remove = useCart((s) => s.remove);
  const subtotal = lines.reduce((n, l) => n + l.qty * l.price, 0);

  const promo = usePromo();
  const discount = promo.status === "applied" ? promo.discount : 0;
  const total = Math.max(0, subtotal - discount);

  if (lines.length === 0) {
    return (
      <>
        <PageHeader
          eyebrow={t.cart.title}
          title={
            locale === "id"
              ? ["Keranjangmu", "masih kosong,", "yuk mulai."]
              : ["Your cart is", "still empty,", "let's start."]
          }
          subtitle={
            locale === "id"
              ? "Belum tahu mulai dari mana? Pilih yang lagi dialami kulitmu, kami tunjukkan produk yang cocok."
              : "Not sure where to start? Pick what your skin is doing and we'll show you what fits."
          }
        />
        <section className="container-bleed py-12 lg:py-16">
          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 border-t border-line">
            {concerns.map((c) => {
              const Icon = concernIcon(c.icon);
              return (
                <li key={c.slug} className="border-b border-line lg:border-b-0 lg:border-r lg:last:border-r-0">
                  <Link
                    href={`/products?concern=${c.slug}`}
                    className="group flex h-full gap-3 py-5 lg:px-5 lg:first:pl-0 transition-colors hover:text-brand"
                  >
                    <Icon aria-hidden className="mt-1 h-4 w-4 shrink-0 text-brand" />
                    <span>
                      <span className="block font-display text-xl tracking-tight">{c.name[locale]}</span>
                      <span className="mt-1 block text-sm text-ink-muted">{c.short[locale]}</span>
                    </span>
                    <ArrowRight
                      aria-hidden
                      className="ml-auto mt-1.5 h-4 w-4 shrink-0 opacity-0 -translate-x-1 transition-[opacity,transform] duration-300 ease-out-quart group-hover:opacity-100 group-hover:translate-x-0"
                    />
                  </Link>
                </li>
              );
            })}
          </ul>
          <Button asChild size="lg" shape="pill" className="mt-10">
            <Link href="/products">{t.cart.browse}</Link>
          </Button>
        </section>
      </>
    );
  }

  return (
    <>
      <PageHeader
        eyebrow={t.cart.title}
        title={
          locale === "id"
            ? [`${lines.length} produk`, "siap diracik", "ke kulitmu."]
            : [`${lines.length} products`, "ready for", "your skin."]
        }
      />
      <section className="container-bleed py-12">
        <div className="grid grid-cols-12 gap-x-6 gap-y-10">
          {/* Lines */}
          <div className="col-span-12 lg:col-span-8">
            <div className="hidden md:grid grid-cols-12 gap-4 pb-3 border-b border-line eyebrow text-ink-soft">
              <div className="col-span-6">{t.cart.product}</div>
              <div className="col-span-2 text-right">{t.cart.price}</div>
              <div className="col-span-3 text-center">{t.cart.qty}</div>
              <div className="col-span-1 text-right">{t.cart.subtotal}</div>
            </div>

            <ul>
              {lines.map((l) => (
                <li key={l.id} className="grid grid-cols-12 gap-4 py-6 border-b border-line items-center">
                  <div className="col-span-12 md:col-span-6 flex items-center gap-4">
                    <div className="h-20 w-20 sm:h-24 sm:w-24 shrink-0 bg-bone overflow-hidden">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={l.image} alt={l.name} className="h-full w-full object-cover" />
                    </div>
                    <div className="min-w-0">
                      <Link
                        href={`/products/${l.slug}`}
                        className="font-display text-lg leading-snug hover:text-brand transition-colors"
                      >
                        {l.name}
                      </Link>
                      {(l.variantName || l.size) && <div className="text-xs text-ink-soft mt-0.5">{[l.variantName, l.size].filter(Boolean).join(" · ")}</div>}
                      <button
                        onClick={() => remove(l.id)}
                        className="md:hidden mt-2 text-xs text-ink-soft hover:text-brand inline-flex items-center gap-1"
                      >
                        <X className="h-3 w-3" />
                        {t.cart.remove}
                      </button>
                    </div>
                  </div>
                  <div className="hidden md:block col-span-2 text-right text-sm tabular-nums text-ink-muted">
                    {formatIDR(l.price)}
                  </div>
                  <div className="col-span-6 md:col-span-3 flex md:justify-center">
                    <div className="inline-flex items-center border border-line">
                      <button
                        className="h-9 w-9 inline-flex items-center justify-center text-ink-muted hover:text-ink hover:bg-bone transition-colors"
                        onClick={() => setQty(l.id, l.qty - 1)}
                        aria-label="Decrease"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="w-9 text-center text-sm tabular-nums">{l.qty}</span>
                      <button
                        className="h-9 w-9 inline-flex items-center justify-center text-ink-muted hover:text-ink hover:bg-bone transition-colors"
                        onClick={() => setQty(l.id, l.qty + 1)}
                        aria-label="Increase"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                  <div className="col-span-6 md:col-span-1 text-right text-sm font-medium tabular-nums">
                    {formatIDR(l.price * l.qty)}
                  </div>
                  <button
                    onClick={() => remove(l.id)}
                    className="hidden md:inline-flex col-span-1 justify-end text-ink-soft hover:text-brand transition-colors"
                    aria-label={t.cart.remove}
                  >
                    <X className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Summary */}
          <aside className="col-span-12 lg:col-span-4 lg:pl-6 lg:sticky lg:top-28 lg:self-start">
            <div className="border border-line p-6 lg:p-8 bg-bone/30">
              <div className="eyebrow text-ink-soft mb-4">
                {locale === "id" ? "Ringkasan" : "Summary"}
              </div>

              <div className="space-y-3 text-sm">
                <Row label={t.cart.subtotal} value={formatIDR(subtotal)} />
                {discount > 0 && (
                  <Row
                    label={`${t.cart.discount} (${promo.status === "applied" ? promo.code : ""})`}
                    value={`− ${formatIDR(discount)}`}
                    accent
                  />
                )}
                <Row label={t.cart.shipping} value={t.cart.shippingNote} muted />
              </div>

              <div className="mt-5 pt-5 border-t border-line flex items-baseline justify-between">
                <span className="text-sm text-ink-muted">{t.cart.total}</span>
                <span className="font-display text-3xl tabular-nums">{formatIDR(total)}</span>
              </div>

              <div className="mt-6">
                <PromoField state={promo} />
              </div>

              <Button asChild size="lg" className="w-full mt-7">
                <Link href="/checkout">
                  {t.cart.checkout}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}

function Row({ label, value, muted, accent }: { label: string; value: string; muted?: boolean; accent?: boolean }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-ink-muted">{label}</span>
      <span className={accent ? "text-brand tabular-nums" : muted ? "text-ink-soft tabular-nums" : "tabular-nums"}>
        {value}
      </span>
    </div>
  );
}
