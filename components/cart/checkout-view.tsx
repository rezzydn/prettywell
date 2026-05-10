"use client";

import Link from "next/link";
import { useState } from "react";
import { Check, ChevronRight } from "lucide-react";
import { useCart } from "@/lib/cart";
import { useLocale } from "@/lib/locale-provider";
import { formatIDR, cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export function CheckoutView() {
  const { t, locale } = useLocale();
  const lines = useCart((s) => s.lines);
  const subtotal = lines.reduce((n, l) => n + l.qty * l.price, 0);

  const [shipping, setShipping] = useState<"reg" | "next">("reg");
  const [pay, setPay] = useState<"va" | "ewallet" | "qris" | "cod">("va");
  const [done, setDone] = useState(false);

  const shipFee = shipping === "next" ? 25000 : 12000;
  const total = subtotal + shipFee;

  if (done) {
    return (
      <section className="container-bleed py-24 max-w-xl">
        <div className="inline-flex items-center justify-center h-12 w-12 bg-brand text-paper">
          <Check className="h-5 w-5" />
        </div>
        <h1 className="mt-6 font-display text-4xl md:text-5xl tracking-tight">
          {locale === "id" ? "Pesananmu sudah masuk." : "Your order is in."}
        </h1>
        <p className="mt-4 text-ink-muted leading-relaxed pretty">
          {locale === "id"
            ? "Kami sudah kirim ringkasan ke emailmu. Pesanan biasanya kami proses dalam 1×24 jam kerja, lalu kamu bisa lacak via menu Pesanan Saya."
            : "A summary has been sent to your email. We usually process orders within 1×24 working hours; you can track it under My Orders."}
        </p>
        <div className="mt-8 flex gap-4">
          <Button asChild>
            <Link href="/account/orders">{locale === "id" ? "Lihat pesanan" : "View order"}</Link>
          </Button>
          <Button asChild variant="ghost">
            <Link href="/products">{locale === "id" ? "Belanja lagi" : "Keep shopping"}</Link>
          </Button>
        </div>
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
            onSubmit={(e) => {
              e.preventDefault();
              setDone(true);
            }}
            className="mt-10 space-y-12"
          >
            <Section number="01" title={t.checkout.contact}>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2">
                <Field label={t.account.email}>
                  <Input type="email" required placeholder="kamu@email.com" />
                </Field>
                <Field label={t.account.phone}>
                  <Input type="tel" required placeholder="08xx xxxx xxxx" />
                </Field>
              </div>
            </Section>

            <Section number="02" title={t.checkout.shipping}>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2">
                <Field label={t.account.name} className="sm:col-span-2">
                  <Input required />
                </Field>
                <Field label={locale === "id" ? "Alamat" : "Address"} className="sm:col-span-2">
                  <Input required />
                </Field>
                <Field label={locale === "id" ? "Kota" : "City"}>
                  <Input required />
                </Field>
                <Field label={locale === "id" ? "Kode pos" : "Postal code"}>
                  <Input required />
                </Field>
              </div>
            </Section>

            <Section number="03" title={t.checkout.method}>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Choice
                  active={shipping === "reg"}
                  onClick={() => setShipping("reg")}
                  title={locale === "id" ? "Regular (1–3 hari)" : "Regular (1–3 days)"}
                  detail={formatIDR(12000)}
                />
                <Choice
                  active={shipping === "next"}
                  onClick={() => setShipping("next")}
                  title={locale === "id" ? "Next-day (1 hari)" : "Next-day (1 day)"}
                  detail={formatIDR(25000)}
                />
              </div>
            </Section>

            <Section number="04" title={t.checkout.payment}>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {(
                  [
                    ["va", "Virtual account"],
                    ["ewallet", "E-wallet"],
                    ["qris", "QRIS"],
                    ["cod", "COD"],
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

            <Button type="submit" size="lg" className="w-full sm:w-auto">
              {t.checkout.placeOrder}
            </Button>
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
              <Row label={t.cart.shipping} value={formatIDR(shipFee)} />
            </div>
            <div className="mt-3 pt-3 border-t border-line flex items-baseline justify-between">
              <span className="text-sm text-ink-muted">{t.cart.total}</span>
              <span className="font-display text-3xl tabular-nums">{formatIDR(total)}</span>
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
