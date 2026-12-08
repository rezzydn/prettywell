"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { ChevronRight, Loader2 } from "lucide-react";
import { useCart } from "@/lib/cart";
import { SHIPPING, type PaymentOption, type ShippingKey } from "@/lib/shipping";
import { placeOrder, type PlaceOrderResult } from "@/app/(shop)/checkout/actions";
import { PromoField, promoMessage, usePromo } from "@/components/cart/promo";
import { useLocale } from "@/lib/locale-provider";
import { formatIDR, cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export function CheckoutView() {
  const { t, locale } = useLocale();
  const lines = useCart((s) => s.lines);
  const clearCart = useCart((s) => s.clear);
  const subtotal = lines.reduce((n, l) => n + l.qty * l.price, 0);

  const [shipping, setShipping] = useState<ShippingKey>("reg");
  const [pay, setPay] = useState<PaymentOption>("VA");
  const [error, setError] = useState<Exclude<PlaceOrderResult, { ok: true }> | null>(null);
  const [pending, startTransition] = useTransition();
  const promo = usePromo();
  const promoCode = useCart((s) => s.promoCode);

  const shipFee = SHIPPING[shipping].fee;
  const discount = promo.status === "applied" ? promo.discount : 0;
  const total = subtotal - discount + shipFee;

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const field = (k: string) => String(f.get(k) ?? "");
    setError(null);
    startTransition(async () => {
      const res = await placeOrder({
        lines: lines.map((l) => ({ id: l.id, qty: l.qty })),
        email: field("email"),
        phone: field("phone"),
        name: field("name"),
        address: field("address"),
        city: field("city"),
        postalCode: field("postalCode"),
        shipping,
        payment: pay,
        // Only a code the server just accepted; a rejected one is never sent.
        promoCode: promo.status === "applied" ? promo.code : null,
      }).catch(() => ({ ok: false, error: "payment" }) as const);
      if (!res.ok) {
        setError(res);
        return;
      }
      // The order (with its payment link) is saved server-side, so the cart can go.
      clearCart();
      window.location.assign(res.redirectUrl);
    });
  }

  const errors = {
    invalid:
      locale === "id"
        ? "Cek lagi datamu: email, nomor HP, alamat, dan kode pos 5 digit."
        : "Please check your details: email, phone, address, and a 5-digit postal code.",
    empty: locale === "id" ? "Keranjangmu masih kosong." : "Your cart is empty.",
    unavailable:
      locale === "id"
        ? "Ada produk di keranjang yang sudah tidak tersedia. Hapus lalu coba lagi."
        : "Something in your cart is no longer available. Remove it and try again.",
    payment:
      locale === "id"
        ? "Pembayaran online sedang tidak bisa dibuat. Coba lagi sebentar, atau pilih COD."
        : "We couldn't start the online payment. Try again in a moment, or choose COD.",
  };

  if (lines.length === 0 && !pending) {
    return (
      <section className="container-bleed py-24 max-w-xl">
        <h1 className="font-display text-4xl md:text-5xl tracking-tight">{t.checkout.title}</h1>
        <p className="mt-4 text-ink-muted">{errors.empty}</p>
        <Button asChild className="mt-8">
          <Link href="/products">{locale === "id" ? "Lihat produk" : "Browse products"}</Link>
        </Button>
      </section>
    );
  }

  return (
    <section className="container-bleed py-12">
      <nav className="flex items-center gap-1.5 text-eyebrow text-ink-soft mb-6">
        <Link href="/cart" className="hover:text-brand">
          {t.nav.cart}
        </Link>
        <ChevronRight className="h-3 w-3" />
        <span className="text-ink">{t.checkout.title}</span>
      </nav>

      <div className="grid grid-cols-12 gap-x-6 gap-y-10">
        {/* Form */}
        <div className="col-span-12 lg:col-span-7 xl:col-span-8">
          <h1 className="font-display text-4xl md:text-6xl tracking-tight">{t.checkout.title}</h1>

          <form
            onSubmit={submit}
            className="mt-10 space-y-12"
          >
            <Section number="01" title={t.checkout.contact}>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2">
                <Field label={t.account.email}>
                  <Input name="email" type="email" autoComplete="email" required placeholder="kamu@email.com" />
                </Field>
                <Field label={t.account.phone}>
                  <Input name="phone" type="tel" autoComplete="tel" required placeholder="08xx xxxx xxxx" />
                </Field>
              </div>
            </Section>

            <Section number="02" title={t.checkout.shipping}>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2">
                <Field label={t.account.name} className="sm:col-span-2">
                  <Input name="name" autoComplete="name" required />
                </Field>
                <Field label={locale === "id" ? "Alamat" : "Address"} className="sm:col-span-2">
                  <Input name="address" autoComplete="street-address" required />
                </Field>
                <Field label={locale === "id" ? "Kota" : "City"}>
                  <Input name="city" autoComplete="address-level2" required />
                </Field>
                <Field label={locale === "id" ? "Kode pos" : "Postal code"}>
                  <Input
                    name="postalCode"
                    autoComplete="postal-code"
                    inputMode="numeric"
                    pattern="[0-9]{5}"
                    maxLength={5}
                    required
                  />
                </Field>
              </div>
            </Section>

            <Section number="03" title={t.checkout.method}>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {(Object.keys(SHIPPING) as ShippingKey[]).map((k) => (
                  <Choice
                    key={k}
                    active={shipping === k}
                    onClick={() => setShipping(k)}
                    title={SHIPPING[k].label[locale]}
                    detail={formatIDR(SHIPPING[k].fee)}
                  />
                ))}
              </div>
            </Section>

            <Section number="04" title={t.checkout.payment}>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {(
                  [
                    ["VA", "Virtual account"],
                    ["EWALLET", "E-wallet"],
                    ["QRIS", "QRIS"],
                    ["COD", "COD"],
                  ] as const
                ).map(([k, label]) => (
                  <Choice
                    key={k}
                    active={pay === k}
                    onClick={() => setPay(k)}
                    title={label}
                  />
                ))}
              </div>
            </Section>

            <div className="space-y-3">
              {error && (
                <p role="alert" className="text-sm text-brand">
                  {error.error === "promo"
                    ? `${promoMessage(error.promo, locale)} ${locale === "id" ? "Hapus kodenya untuk lanjut." : "Remove the code to continue."}`
                    : error.error === "stock"
                      ? locale === "id"
                        ? error.available > 0
                          ? `Stok ${error.product} tinggal ${error.available}. Kurangi jumlahnya di keranjang.`
                          : `${error.product} baru saja habis. Hapus dari keranjang untuk lanjut.`
                        : error.available > 0
                          ? `Only ${error.available} of ${error.product} left. Lower the quantity in your cart.`
                          : `${error.product} just sold out. Remove it from your cart to continue.`
                      : errors[error.error]}
                </p>
              )}
              {/* Below lg the full summary sits after the form, so restate the total before paying. */}
              <div className="lg:hidden flex items-baseline justify-between gap-4 border-t border-line pt-4">
                <span className="text-sm text-ink-muted">
                  {t.cart.total}
                  {discount > 0 && promo.status === "applied" && (
                    <span className="ml-2 text-brand">
                      ({locale === "id" ? "hemat" : "saved"} {formatIDR(discount)})
                    </span>
                  )}
                </span>
                <span className="font-display text-2xl tabular-nums">{formatIDR(total)}</span>
              </div>
              <Button
                type="submit"
                size="lg"
                className="w-full sm:w-auto"
                disabled={pending || (!!promoCode && promo.status === "checking")}
                aria-busy={pending}
              >
                {pending && <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden />}
                {pay === "COD" ? t.checkout.placeOrder : locale === "id" ? "Lanjut bayar" : "Continue to payment"}
              </Button>
              {pay !== "COD" && (
                <p className="text-xs text-ink-soft">
                  {locale === "id"
                    ? "Kamu akan diarahkan ke halaman pembayaran aman Xendit."
                    : "You'll be taken to Xendit's secure payment page."}
                </p>
              )}
            </div>
          </form>
        </div>

        {/* Summary */}
        <aside className="col-span-12 lg:col-span-5 xl:col-span-4 lg:pl-6 lg:sticky lg:top-28 lg:self-start">
          <div className="border border-line bg-bone/30 p-6 lg:p-8">
            <div className="eyebrow text-ink-soft mb-4">{t.checkout.summary}</div>

            <ul className="space-y-4">
              {lines.map((l) => (
                <li key={l.id} className="flex gap-3">
                  <div className="relative h-14 w-14 shrink-0 bg-paper">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={l.image} alt={l.name} className="h-full w-full object-cover" />
                    <span className="absolute -top-1.5 -right-1.5 inline-flex items-center justify-center h-5 min-w-[20px] px-1 text-[10px] bg-ink text-paper tabular-nums">
                      {l.qty}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0 text-sm">
                    <div className="font-medium truncate">{l.name}</div>
                    {l.size && <div className="text-xs text-ink-soft">{l.size}</div>}
                  </div>
                  <div className="text-sm tabular-nums">{formatIDR(l.price * l.qty)}</div>
                </li>
              ))}
            </ul>

            <div className="mt-6 pt-5 border-t border-line space-y-2 text-sm">
              <Row label={t.cart.subtotal} value={formatIDR(subtotal)} />
              {discount > 0 && promo.status === "applied" && (
                <Row label={`${t.cart.discount} (${promo.code})`} value={`− ${formatIDR(discount)}`} />
              )}
              <Row label={t.cart.shipping} value={formatIDR(shipFee)} />
            </div>
            <div className="mt-3 pt-3 border-t border-line flex items-baseline justify-between">
              <span className="text-sm text-ink-muted">{t.cart.total}</span>
              <span className="font-display text-3xl tabular-nums">{formatIDR(total)}</span>
            </div>
            <div className="mt-6">
              <PromoField state={promo} />
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}

function Section({ number, title, children }: { number: string; title: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="flex items-baseline gap-3 mb-5">
        <span className="eyebrow text-ink-soft">{number}</span>
        <h2 className="font-display text-2xl tracking-tight">{title}</h2>
      </div>
      {children}
    </div>
  );
}

function Field({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <label className={cn("block", className)}>
      <span className="block eyebrow text-ink-soft">{label}</span>
      {children}
    </label>
  );
}

function Choice({
  active,
  onClick,
  title,
  detail,
}: {
  active: boolean;
  onClick: () => void;
  title: string;
  detail?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "border text-left px-4 py-3.5 transition-colors",
        active
          ? "border-ink bg-ink text-paper"
          : "border-line hover:border-ink/40",
      )}
    >
      <div className="text-sm font-medium">{title}</div>
      {detail && <div className={cn("text-xs mt-0.5", active ? "text-paper/70" : "text-ink-soft")}>{detail}</div>}
    </button>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-ink-muted">{label}</span>
      <span className="tabular-nums">{value}</span>
    </div>
  );
}
