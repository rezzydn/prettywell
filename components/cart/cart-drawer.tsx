"use client";

import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, X } from "lucide-react";
import { useCart } from "@/lib/cart";
import { useLocale } from "@/lib/locale-provider";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { formatIDR } from "@/lib/utils";

export function CartDrawer() {
  const { t } = useLocale();
  const open = useCart((s) => s.open);
  const setOpen = useCart((s) => s.setOpen);
  const lines = useCart((s) => s.lines);
  const setQty = useCart((s) => s.setQty);
  const remove = useCart((s) => s.remove);
  const subtotal = lines.reduce((n, l) => n + l.qty * l.price, 0);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent side="right" className="flex flex-col p-0">
        <SheetHeader>
          <SheetTitle className="font-display tracking-tight">{t.cart.title}</SheetTitle>
          <p className="mt-1 text-xs text-ink-soft">
            {lines.length} {lines.length === 1 ? "item" : "items"}
          </p>
        </SheetHeader>

        {lines.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center px-6">
            <div className="font-display text-3xl text-ink-muted balance">{t.cart.empty}</div>
            <Button
              asChild
              variant="outline"
              size="md"
              className="mt-6"
              onClick={() => setOpen(false)}
            >
              <Link href="/products">{t.cart.browse}</Link>
            </Button>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto divide-y divide-line">
              {lines.map((l) => (
                <div key={l.id} className="flex gap-4 px-6 py-5">
                  <div className="relative h-20 w-20 shrink-0 bg-bone overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={l.image} alt={l.name} className="h-full w-full object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <Link
                          href={`/products/${l.slug}`}
                          onClick={() => setOpen(false)}
                          className="text-sm font-medium hover:text-brand transition-colors block truncate"
                        >
                          {l.name}
                        </Link>
                        {(l.variantName || l.size) && <div className="text-xs text-ink-soft mt-0.5">{[l.variantName, l.size].filter(Boolean).join(" · ")}</div>}
                      </div>
                      <button
                        onClick={() => remove(l.id)}
                        className="text-ink-soft hover:text-brand transition-colors"
                        aria-label={t.cart.remove}
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-3 flex items-end justify-between">
                      <QtyStepper qty={l.qty} onChange={(q) => setQty(l.id, q)} />
                      <div className="text-sm tabular-nums">{formatIDR(l.price * l.qty)}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-line px-6 py-5 space-y-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-ink-muted">{t.cart.subtotal}</span>
                <span className="font-medium tabular-nums">{formatIDR(subtotal)}</span>
              </div>
              <div className="flex items-center justify-between text-xs text-ink-soft">
                <span>{t.cart.shipping}</span>
                <span>{t.cart.shippingNote}</span>
              </div>
              <Button asChild size="lg" className="w-full" onClick={() => setOpen(false)}>
                <Link href="/checkout">{t.cart.checkout}</Link>
              </Button>
              <Link
                href="/cart"
                onClick={() => setOpen(false)}
                className="block text-center text-xs text-ink-soft hover:text-ink link-underline mx-auto w-fit"
              >
                {t.nav.cart}
              </Link>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}

function QtyStepper({ qty, onChange }: { qty: number; onChange: (q: number) => void }) {
  return (
    <div className="inline-flex items-center border border-line">
      <button
        className="h-8 w-8 inline-flex items-center justify-center text-ink-muted hover:text-ink hover:bg-bone transition-colors"
        onClick={() => onChange(qty - 1)}
        aria-label="Decrease"
      >
        <Minus className="h-3 w-3" />
      </button>
      <span className="w-8 text-center text-sm tabular-nums">{qty}</span>
      <button
        className="h-8 w-8 inline-flex items-center justify-center text-ink-muted hover:text-ink hover:bg-bone transition-colors"
        onClick={() => onChange(qty + 1)}
        aria-label="Increase"
      >
        <Plus className="h-3 w-3" />
      </button>
    </div>
  );
}
