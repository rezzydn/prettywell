"use client";

import Link from "next/link";
import { useState } from "react";
import { Minus, Plus, X, ArrowRight, Tag } from "lucide-react";
import { useCart } from "@/lib/cart";
import { useLocale } from "@/lib/locale-provider";
import { formatIDR } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/products/page-header";

export function CartView() {
  const { t, locale } = useLocale();
  const lines = useCart((s) => s.lines);
  const setQty = useCart((s) => s.setQty);
  const remove = useCart((s) => s.remove);
  const subtotal = lines.reduce((n, l) => n + l.qty * l.price, 0);

  const [code, setCode] = useState("");
  const [discount, setDiscount] = useState(0);
  const [applied, setApplied] = useState<string | null>(null);

  const apply = () => {
    if (code.trim().toUpperCase() === "ONGR01") {
      setDiscount(15000);
      setApplied("ONGR01");
    } else if (code.trim()) {
      setDiscount(0);
      setApplied("invalid");
    }
  };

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
        />
        <section className="container-bleed py-16">
          <Button asChild size="lg" shape="pill">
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
                      {l.size && <div className="text-xs text-ink-soft mt-0.5">{l.size}</div>}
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
                  <Row label={`${t.cart.discount} (${applied})`} value={`− ${formatIDR(discount)}`} accent />
                )}
                <Row label={t.cart.shipping} value={t.cart.shippingNote} muted />
              </div>

              <div className="mt-5 pt-5 border-t border-line flex items-baseline justify-between">
                <span className="text-sm text-ink-muted">{t.cart.total}</span>
                <span className="font-display text-3xl tabular-nums">{formatIDR(total)}</span>
              </div>

              <div className="mt-6">
                <label className="eyebrow text-ink-soft block mb-2">{t.cart.voucher}</label>
                <div className="flex items-center border-b border-ink/20 focus-within:border-brand transition-colors">
                  <Tag className="h-4 w-4 text-ink-soft mr-2" />
                  <input
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="ONGR01"
                    className="flex-1 bg-transparent py-2.5 text-sm outline-none placeholder:text-ink-soft uppercase tracking-widest"
                  />
                  <button
                    onClick={apply}
                    className="text-eyebrow text-brand hover:text-brand-ink transition-colors px-2"
                  >
                    {t.cart.apply}
                  </button>
                </div>
                {applied === "invalid" && (
                  <p className="mt-1.5 text-xs text-brand">
                    {locale === "id" ? "Kode tidak valid." : "Invalid code."}
                  </p>
                )}
                {applied === "ONGR01" && (
                  <p className="mt-1.5 text-xs text-brand">
                    {locale === "id" ? "Kode diterapkan." : "Code applied."}
                  </p>
                )}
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
