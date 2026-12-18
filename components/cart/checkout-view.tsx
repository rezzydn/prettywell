"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, useTransition } from "react";
import {
  AlertCircle,
  BadgeCheck,
  Banknote,
  Check,
  ChevronDown,
  CreditCard,
  Loader2,
  Lock,
  RotateCcw,
  ShoppingBag,
  Truck,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { useCart, type CartLine } from "@/lib/cart";
import { SHIPPING, type PaymentOption, type ShippingKey } from "@/lib/shipping";
import { placeOrder, type PlaceOrderResult } from "@/app/(shop)/checkout/actions";
import { PromoField, promoMessage, usePromo } from "@/components/cart/promo";
import { useLocale } from "@/lib/locale-provider";
import { formatIDR, cn } from "@/lib/utils";
import { assetUrl } from "@/lib/assets";
import { Button } from "@/components/ui/button";
import { Steps } from "@/components/cart/checkout-steps";
import { PAYMENT_METHODS } from "@/lib/payment-methods";
import { TIER_LABEL, chooseDiscount, type MemberPerk } from "@/lib/membership";

// ----- Details & validation ---------------------------------------------------------------

type Details = {
  email: string;
  phone: string;
  name: string;
  address: string;
  city: string;
  postalCode: string;
};
type FieldKey = keyof Details;

const EMPTY: Details = { email: "", phone: "", name: "", address: "", city: "", postalCode: "" };
/** Contact + address are remembered on this device only, never sent anywhere else. */
const SAVED_KEY = "pw.checkout";

// Same rules as placeOrder on the server, so a form that passes here passes there.
const VALID: Record<FieldKey, (v: string) => boolean> = {
  email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()),
  phone: (v) => v.replace(/\D/g, "").length >= 9,
  name: (v) => v.trim().length > 0,
  address: (v) => v.trim().length > 0,
  city: (v) => v.trim().length > 0,
  postalCode: (v) => /^\d{5}$/.test(v.trim()),
};
const CONTACT: FieldKey[] = ["email", "phone"];
const ADDRESS: FieldKey[] = ["name", "address", "city", "postalCode"];

/** The signed-in member, if any: prefills contact details and prices their tier benefit. */
export type CheckoutMember = { name: string; email: string; phone: string; perk: MemberPerk };

export function CheckoutView({ member }: { member: CheckoutMember | null }) {
  const { t, locale } = useLocale();
  const id = locale === "id";
  const lines = useCart((s) => s.lines);
  const clearCart = useCart((s) => s.clear);
  const promoCode = useCart((s) => s.promoCode);
  const promo = usePromo();
  const subtotal = lines.reduce((n, l) => n + l.qty * l.price, 0);
  const itemCount = lines.reduce((n, l) => n + l.qty, 0);

  // The cart lives in localStorage: wait for it so an empty state never flashes.
  const [ready, setReady] = useState(false);
  const [details, setDetails] = useState<Details>(EMPTY);
  const [touched, setTouched] = useState<Partial<Record<FieldKey, boolean>>>({});
  const [remember, setRemember] = useState(true);
  const [shipping, setShipping] = useState<ShippingKey>("reg");
  const [pay, setPay] = useState<PaymentOption>("VA");
  const [error, setError] = useState<Exclude<PlaceOrderResult, { ok: true }> | null>(null);
  const [pending, startTransition] = useTransition();
  const errorRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(SAVED_KEY) ?? "null");
      if (saved && typeof saved === "object") {
        setDetails((d) => {
          const next = { ...d };
          for (const k of Object.keys(EMPTY) as FieldKey[]) {
            if (typeof saved[k] === "string") next[k] = saved[k].slice(0, 500);
          }
          return next;
        });
      }
    } catch {
      /* ignore unreadable saved details */
    }
    if (member) {
      // The account's details win for contact; a saved address is kept.
      setDetails((d) => ({ ...d, email: member.email, name: d.name || member.name, phone: d.phone || member.phone }));
    }
    setReady(true);
    // Runs once on mount; `member` comes from the server and doesn't change on this page.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (error) errorRef.current?.focus();
  }, [error]);

  // Same rule the server applies: member benefit or promo code, whichever saves more.
  const baseShipFee = SHIPPING[shipping].fee;
  const choice = chooseDiscount(subtotal, baseShipFee, member?.perk ?? null, promo.status === "applied" ? promo.discount : null);
  const shipFee = choice.shippingFee;
  const discount = choice.discount;
  const total = subtotal - discount + shipFee;
  const saved = discount + (baseShipFee - shipFee);
  const discountLabel =
    choice.kind === "promo" && promo.status === "applied"
      ? promo.code
      : choice.kind === "member"
        ? `Member ${TIER_LABEL[choice.tier]}${member && member.perk.pct ? ` ${member.perk.pct}%` : ""}`
        : null;
  const promoSkipped =
    promo.status === "applied" && choice.kind === "member"
      ? id
        ? `Kode ${promo.code} tidak dipakai karena benefit member lebih hemat.`
        : `Code ${promo.code} isn't used because your member benefit saves more.`
      : null;
  const contactDone = CONTACT.every((k) => VALID[k](details[k]));
  const addressDone = ADDRESS.every((k) => VALID[k](details[k]));
  const busy = pending || (!!promoCode && promo.status === "checking");

  const set = (k: FieldKey) => (v: string) => setDetails((d) => ({ ...d, [k]: v }));
  const fieldError = (k: FieldKey) => (touched[k] && !VALID[k](details[k]) ? MESSAGES[k][locale] : undefined);

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const invalid = (Object.keys(VALID) as FieldKey[]).filter((k) => !VALID[k](details[k]));
    if (invalid.length) {
      setTouched(Object.fromEntries(invalid.map((k) => [k, true])));
      formRef.current?.querySelector<HTMLInputElement>(`[name="${invalid[0]}"]`)?.focus();
      return;
    }
    setError(null);
    try {
      if (remember) localStorage.setItem(SAVED_KEY, JSON.stringify(details));
      else localStorage.removeItem(SAVED_KEY);
    } catch {
      /* storage full or blocked: checkout still works */
    }
    startTransition(async () => {
      const res = await placeOrder({
        lines: lines.map((l) => ({ id: l.id, qty: l.qty })),
        ...details,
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
    invalid: id
      ? "Cek lagi datamu: email, nomor HP, alamat, dan kode pos 5 digit."
      : "Please check your details: email, phone, address, and a 5-digit postal code.",
    empty: id ? "Keranjangmu masih kosong." : "Your cart is empty.",
    unavailable: id
      ? "Ada produk di keranjang yang sudah tidak tersedia. Hapus lalu coba lagi."
      : "Something in your cart is no longer available. Remove it and try again.",
    payment: id
      ? "Pembayaran online sedang tidak bisa dibuat. Coba lagi sebentar, atau pilih COD."
      : "We couldn't start the online payment. Try again in a moment, or choose COD.",
  };
  const errorText =
    error &&
    (error.error === "promo"
      ? `${promoMessage(error.promo, locale)} ${id ? "Hapus kodenya untuk lanjut." : "Remove the code to continue."}`
      : error.error === "stock"
        ? id
          ? error.available > 0
            ? `Stok ${error.product} tinggal ${error.available}. Kurangi jumlahnya di keranjang.`
            : `${error.product} baru saja habis. Hapus dari keranjang untuk lanjut.`
          : error.available > 0
            ? `Only ${error.available} of ${error.product} left. Lower the quantity in your cart.`
            : `${error.product} just sold out. Remove it from your cart to continue.`
        : errors[error.error]);

  const payLabel =
    pay === "COD"
      ? `${t.checkout.placeOrder} · ${formatIDR(total)}`
      : `${id ? "Bayar" : "Pay"} ${formatIDR(total)}`;

  if (!ready) {
    return (
      <section className="container-bleed flex min-h-[60vh] items-center justify-center" aria-busy>
        <Loader2 className="h-6 w-6 animate-spin text-ink-soft" aria-label={id ? "Memuat" : "Loading"} />
      </section>
    );
  }

  if (lines.length === 0 && !pending) {
    return (
      <section className="container-bleed py-24">
        <div className="mx-auto max-w-md text-center">
          <span className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-full bg-brand-tint text-brand">
            <ShoppingBag className="h-6 w-6" aria-hidden />
          </span>
          <h1 className="mt-6 font-display text-4xl tracking-tight">{errors.empty}</h1>
          <p className="mt-3 text-ink-muted">
            {id
              ? "Pilih dulu produk yang cocok buat kulitmu, lalu balik ke sini."
              : "Pick something for your skin first, then come back here."}
          </p>
          <Button asChild className="mt-8">
            <Link href="/products">{id ? "Lihat produk" : "Browse products"}</Link>
          </Button>
        </div>
      </section>
    );
  }

  return (
    <section className="container-bleed pt-8 lg:pt-12 lg:pb-24">
      <Steps
        items={[
          { label: t.nav.cart, href: "/cart", state: "done" },
          { label: id ? "Detail & bayar" : "Details & payment", state: "current" },
          { label: id ? "Selesai" : "Done", state: "todo" },
        ]}
      />

      <div className="mt-8 grid grid-cols-1 gap-x-12 gap-y-8 lg:mt-10 lg:grid-cols-[minmax(0,1fr)_380px] xl:grid-cols-[minmax(0,1fr)_420px] xl:gap-x-16">
        <div className="min-w-0">
          <h1 className="font-display text-4xl tracking-tight md:text-5xl">{t.checkout.title}</h1>
          <p className="mt-2 text-sm text-ink-muted">
            {id
              ? "Tiga langkah singkat. Datamu cuma dipakai untuk mengirim pesanan ini."
              : "Three short steps. Your details are only used to deliver this order."}
          </p>
          <MemberStrip member={member} />

          {/* Phone & tablet: summary folds away above the form. */}
          <details className="group mt-6 overflow-hidden rounded-2xl border border-line bg-bone/40 lg:hidden">
            <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 px-4 text-sm [&::-webkit-details-marker]:hidden">
              <span className="inline-flex items-center gap-2 text-brand">
                <ShoppingBag className="h-4 w-4" aria-hidden />
                <span className="group-open:hidden">
                  {id ? `Lihat ringkasan (${itemCount} item)` : `Show summary (${itemCount} items)`}
                </span>
                <span className="hidden group-open:inline">{id ? "Tutup ringkasan" : "Hide summary"}</span>
                <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" aria-hidden />
              </span>
              <span className="font-medium tabular-nums">{formatIDR(total)}</span>
            </summary>
            <div className="border-t border-line px-4 pb-5 pt-4">
              <OrderSummary
                lines={lines}
                subtotal={subtotal}
                discount={discount}
                promoCodeLabel={discountLabel}
                shipFee={shipFee}
                shipFree={shipFee === 0 && baseShipFee > 0}
                saved={saved}
                note={promoSkipped}
                total={total}
                promo={<PromoField state={promo} />}
              />
            </div>
          </details>

          <form id="checkout-form" ref={formRef} onSubmit={submit} noValidate className="mt-6 space-y-4 lg:mt-8">
            <Panel step={1} done={contactDone} title={t.checkout.contact}>
              <div className="grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-2">
                <TextField
                  name="email"
                  type="email"
                  autoComplete="email"
                  label={t.account.email}
                  placeholder="kamu@email.com"
                  hint={id ? "Konfirmasi pesanan dikirim ke sini" : "We send your order confirmation here"}
                  value={details.email}
                  onChange={set("email")}
                  onBlur={() => setTouched((x) => ({ ...x, email: true }))}
                  error={fieldError("email")}
                />
                <TextField
                  name="phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  label={t.account.phone}
                  placeholder="08xx xxxx xxxx"
                  hint={id ? "Untuk kurir dan update via WhatsApp" : "For the courier and WhatsApp updates"}
                  value={details.phone}
                  onChange={set("phone")}
                  onBlur={() => setTouched((x) => ({ ...x, phone: true }))}
                  error={fieldError("phone")}
                />
              </div>
            </Panel>

            <Panel step={2} done={addressDone} title={t.checkout.shipping}>
              <div className="grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-6">
                <TextField
                  className="sm:col-span-6"
                  name="name"
                  autoComplete="name"
                  label={id ? "Nama penerima" : "Recipient name"}
                  value={details.name}
                  onChange={set("name")}
                  onBlur={() => setTouched((x) => ({ ...x, name: true }))}
                  error={fieldError("name")}
                />
                <TextField
                  className="sm:col-span-6"
                  name="address"
                  autoComplete="street-address"
                  label={id ? "Alamat lengkap" : "Full address"}
                  placeholder={
                    id ? "Nama jalan, nomor rumah, RT/RW, kecamatan" : "Street, house number, RT/RW, district"
                  }
                  multiline
                  value={details.address}
                  onChange={set("address")}
                  onBlur={() => setTouched((x) => ({ ...x, address: true }))}
                  error={fieldError("address")}
                />
                <TextField
                  className="sm:col-span-4"
                  name="city"
                  autoComplete="address-level2"
                  label={id ? "Kota / kabupaten" : "City / regency"}
                  value={details.city}
                  onChange={set("city")}
                  onBlur={() => setTouched((x) => ({ ...x, city: true }))}
                  error={fieldError("city")}
                />
                <TextField
                  className="sm:col-span-2"
                  name="postalCode"
                  autoComplete="postal-code"
                  inputMode="numeric"
                  maxLength={5}
                  label={id ? "Kode pos" : "Postal code"}
                  placeholder="12345"
                  value={details.postalCode}
                  onChange={(v) => set("postalCode")(v.replace(/\D/g, "").slice(0, 5))}
                  onBlur={() => setTouched((x) => ({ ...x, postalCode: true }))}
                  error={fieldError("postalCode")}
                />
              </div>
              <label className="mt-5 inline-flex min-h-11 cursor-pointer items-center gap-3 text-sm text-ink-muted">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  className="h-4 w-4 accent-[var(--brand)]"
                />
                {id ? "Ingat data ini di perangkat ini untuk pesanan berikutnya" : "Remember these details on this device"}
              </label>
            </Panel>

            <Panel step={3} done icon={Truck} title={t.checkout.method}>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2" role="group" aria-label={t.checkout.method}>
                {(Object.keys(SHIPPING) as ShippingKey[]).map((k) => {
                  const Icon = k === "next" ? Zap : Truck;
                  return (
                    <button
                      key={k}
                      type="button"
                      onClick={() => setShipping(k)}
                      aria-pressed={shipping === k}
                      className={cn(choiceCls(shipping === k), "flex items-start gap-3 px-4 py-4 pr-11")}
                    >
                      <SelectedMark active={shipping === k} />
                      <span
                        className={cn(
                          "mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors",
                          shipping === k ? "bg-brand text-paper" : "bg-bone text-ink-muted",
                        )}
                      >
                        <Icon className="h-4 w-4" aria-hidden />
                      </span>
                      <span className="min-w-0">
                        <span className={cn("block text-sm font-medium", shipping === k && "text-brand")}>
                          {SHIPPING[k].label[locale]}
                        </span>
                        <span className="mt-0.5 block text-xs text-ink-soft">{arrival(k, locale)}</span>
                        <span className="mt-2 block text-sm tabular-nums">{formatIDR(SHIPPING[k].fee)}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </Panel>

            <Panel step={4} done icon={CreditCard} title={t.checkout.payment}>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2" role="group" aria-label={t.checkout.payment}>
                {PAYMENT_METHODS.map((m) => (
                  <PaymentChoice key={m.key} active={pay === m.key} onClick={() => setPay(m.key)} method={m} />
                ))}
              </div>
              <p className="mt-4 inline-flex items-center gap-2 text-xs text-ink-soft">
                <Lock className="h-3.5 w-3.5" aria-hidden />
                {pay === "COD"
                  ? id
                    ? "Siapkan uang pas. Kurir menerima tunai saat paket tiba."
                    : "Have the exact amount ready. The courier takes cash on arrival."
                  : id
                    ? "Setelah ini kamu diarahkan ke halaman pembayaran aman Xendit."
                    : "Next, you'll go to Xendit's secure payment page."}
              </p>
            </Panel>

            {errorText && (
              <div
                ref={errorRef}
                tabIndex={-1}
                role="alert"
                className="flex items-start gap-3 rounded-xl border border-brand/30 bg-brand-tint px-4 py-3.5 text-sm text-brand-ink outline-none"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-brand" aria-hidden />
                <span>{errorText}</span>
              </div>
            )}
          </form>
        </div>

        {/* Desktop summary: sticky, holds the pay button next to the total. */}
        <aside className="hidden lg:block lg:sticky lg:top-28 lg:self-start">
          <div className="rounded-2xl border border-line bg-bone/40 p-6 xl:p-7">
            <div className="flex items-baseline justify-between">
              <h2 className="font-display text-2xl tracking-tight">{t.checkout.summary}</h2>
              <Link href="/cart" className="tap text-sm text-brand hover:text-brand-ink">
                {id ? "Ubah" : "Edit"}
              </Link>
            </div>
            <div className="mt-5">
              <OrderSummary
                lines={lines}
                subtotal={subtotal}
                discount={discount}
                promoCodeLabel={discountLabel}
                shipFee={shipFee}
                shipFree={shipFee === 0 && baseShipFee > 0}
                saved={saved}
                note={promoSkipped}
                total={total}
                promo={<PromoField state={promo} />}
              />
            </div>
            <Button
              type="submit"
              form="checkout-form"
              size="lg"
              className="mt-6 w-full rounded-xl"
              disabled={busy}
              aria-busy={pending}
            >
              {pending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden /> : <Lock className="mr-2 h-4 w-4" aria-hidden />}
              {payLabel}
            </Button>
          </div>
          <Trust />
        </aside>
      </div>

      <div className="pb-8 lg:hidden">
        <Trust />
      </div>

      {/* Phone & tablet: total + pay stay within thumb reach while the form scrolls,
          and park at the end of the section so the footer is never covered. */}
      <div className="sticky bottom-0 z-30 -mx-5 sm:-mx-6 border-t border-line bg-paper/95 backdrop-blur-sm lg:hidden">
        <div className="container-bleed flex items-center gap-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          <div className="min-w-0">
            <div className="text-xs text-ink-soft">
              {t.cart.total}
              {saved > 0 && (
                <span className="ml-1.5 text-brand">
                  ({id ? "hemat" : "saved"} {formatIDR(saved)})
                </span>
              )}
            </div>
            <div className="font-display text-xl tabular-nums">{formatIDR(total)}</div>
          </div>
          <Button
            type="submit"
            form="checkout-form"
            size="lg"
            className="ml-auto min-w-0 flex-1 rounded-xl sm:flex-none sm:px-10"
            disabled={busy}
            aria-busy={pending}
          >
            {pending && <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden />}
            {pay === "COD" ? t.checkout.placeOrder : id ? "Bayar sekarang" : "Pay now"}
          </Button>
        </div>
      </div>
    </section>
  );
}

// ----- Pieces ------------------------------------------------------------------------------

const MESSAGES: Record<FieldKey, { id: string; en: string }> = {
  email: { id: "Masukkan email yang valid, mis. nama@email.com", en: "Enter a valid email, e.g. name@email.com" },
  phone: { id: "Nomor HP minimal 9 digit", en: "Phone number needs at least 9 digits" },
  name: { id: "Nama penerima wajib diisi", en: "Add the recipient's name" },
  address: { id: "Alamat wajib diisi supaya kurir bisa menemukanmu", en: "Add an address so the courier can find you" },
  city: { id: "Kota wajib diisi", en: "Add a city" },
  postalCode: { id: "Kode pos 5 digit", en: "Postal code is 5 digits" },
};

/** "Tiba Kam, 12 Des – Sab, 14 Des" from today, for the shipping choices. */
function arrival(k: ShippingKey, locale: "id" | "en") {
  const [from, to] = k === "next" ? [1, 1] : [1, 3];
  const fmt = new Intl.DateTimeFormat(locale === "id" ? "id-ID" : "en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
  const at = (n: number) => fmt.format(new Date(Date.now() + n * 86_400_000));
  const range = from === to ? at(from) : `${at(from)} – ${at(to)}`;
  return `${locale === "id" ? "Estimasi tiba" : "Arrives"} ${range}`;
}

function Panel({
  step,
  title,
  done,
  icon: Icon,
  children,
}: {
  step: number;
  title: string;
  done: boolean;
  /** Shown instead of the step number / check, for sections that always have a choice made. */
  icon?: LucideIcon;
  children: React.ReactNode;
}) {
  return (
    <fieldset className="rounded-2xl border border-line bg-paper p-5 sm:p-7">
      <legend className="sr-only">{title}</legend>
      <div className="mb-5 flex items-center gap-3" aria-hidden>
        <span
          className={cn(
            "inline-flex h-7 w-7 items-center justify-center rounded-full text-xs font-medium tabular-nums transition-colors duration-300",
            done ? "bg-brand text-paper" : "border border-ink/20 text-ink",
          )}
        >
          {Icon ? (
            <Icon className="h-3.5 w-3.5" strokeWidth={2.25} />
          ) : done ? (
            <Check className="h-3.5 w-3.5" strokeWidth={3} />
          ) : (
            step
          )}
        </span>
        <h2 className="font-display text-xl tracking-tight sm:text-2xl">{title}</h2>
      </div>
      {children}
    </fieldset>
  );
}

function TextField({
  label,
  hint,
  error,
  value,
  onChange,
  multiline,
  className,
  ...rest
}: {
  label: string;
  hint?: string;
  error?: string;
  value: string;
  onChange: (v: string) => void;
  multiline?: boolean;
  className?: string;
} & Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "onChange" | "className">) {
  const uid = useId();
  const msgId = `${uid}-msg`;
  const box = cn(
    "w-full rounded-lg border bg-white/70 px-3.5 text-[15px] text-ink outline-none transition-[border-color,box-shadow] duration-200 placeholder:text-ink-soft/70",
    "focus:border-brand focus:shadow-[0_0_0_3px_color-mix(in_oklch,var(--brand)_14%,transparent)]",
    error ? "border-brand" : "border-line hover:border-ink/30",
  );
  return (
    <div className={className}>
      <label htmlFor={uid} className="mb-1.5 block text-[13px] font-medium text-ink-muted">
        {label}
      </label>
      {multiline ? (
        <textarea
          id={uid}
          name={rest.name}
          autoComplete={rest.autoComplete}
          placeholder={rest.placeholder}
          onBlur={rest.onBlur as unknown as React.FocusEventHandler<HTMLTextAreaElement>}
          rows={2}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={!!error || undefined}
          aria-describedby={error || hint ? msgId : undefined}
          className={cn(box, "min-h-[76px] resize-y py-3 leading-relaxed")}
        />
      ) : (
        <input
          id={uid}
          {...rest}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={!!error || undefined}
          aria-describedby={error || hint ? msgId : undefined}
          className={cn(box, "h-12")}
        />
      )}
      {error ? (
        <p id={msgId} className="mt-1.5 flex items-center gap-1.5 text-xs text-brand">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden />
          {error}
        </p>
      ) : hint ? (
        <p id={msgId} className="mt-1.5 text-xs text-ink-soft">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

function OrderSummary({
  lines,
  subtotal,
  discount,
  promoCodeLabel,
  shipFee,
  shipFree,
  saved,
  note,
  total,
  promo,
}: {
  lines: CartLine[];
  subtotal: number;
  discount: number;
  promoCodeLabel: string | null;
  shipFee: number;
  shipFree: boolean;
  saved: number;
  note: string | null;
  total: number;
  promo: React.ReactNode;
}) {
  const { t, locale } = useLocale();
  return (
    <div>
      <ul className="space-y-4">
        {lines.map((l) => (
          <li key={l.id} className="flex items-center gap-3.5">
            <div className="relative h-16 w-16 shrink-0 rounded-lg border border-line bg-paper">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={l.image} alt="" className="h-full w-full rounded-lg object-contain" />
              <span className="absolute -right-2 -top-2 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-ink px-1 text-[10px] font-medium tabular-nums text-paper">
                {l.qty}
              </span>
            </div>
            <div className="min-w-0 flex-1 text-sm">
              <div className="font-medium leading-snug line-clamp-2">{l.name}</div>
              {(l.variantName || l.size) && (
                <div className="mt-0.5 text-xs text-ink-soft">{[l.variantName, l.size].filter(Boolean).join(" · ")}</div>
              )}
            </div>
            <div className="text-sm tabular-nums">{formatIDR(l.price * l.qty)}</div>
          </li>
        ))}
      </ul>

      <div className="mt-6">{promo}</div>
      {note && <p className="mt-2 text-xs text-ink-muted">{note}</p>}

      <dl className="mt-6 space-y-2.5 border-t border-line pt-5 text-sm">
        <Row label={t.cart.subtotal} value={formatIDR(subtotal)} />
        {discount > 0 && (
          <Row
            label={`${t.cart.discount}${promoCodeLabel ? ` (${promoCodeLabel})` : ""}`}
            value={`− ${formatIDR(discount)}`}
            accent
          />
        )}
        <Row
          label={t.cart.shipping}
          value={shipFree ? (locale === "id" ? "Gratis (member)" : "Free (member)") : formatIDR(shipFee)}
          accent={shipFree}
        />
      </dl>
      <div className="mt-4 flex items-baseline justify-between border-t border-line pt-4">
        <span className="text-sm text-ink-muted">{t.cart.total}</span>
        <span className="font-display text-3xl tabular-nums">{formatIDR(total)}</span>
      </div>
      {saved > 0 && (
        <p className="mt-1 text-right text-xs text-brand">
          {locale === "id" ? `Kamu hemat ${formatIDR(saved)}` : `You save ${formatIDR(saved)}`}
        </p>
      )}
    </div>
  );
}

function Trust() {
  const { locale } = useLocale();
  const id = locale === "id";
  const items = [
    { icon: Lock, text: id ? "Pembayaran aman diproses Xendit" : "Secure payments by Xendit" },
    { icon: BadgeCheck, text: id ? "100% original, langsung dari brand" : "100% original, straight from the brand" },
    { icon: RotateCcw, text: id ? "Retur 7 hari kalau produk tidak sesuai" : "7-day returns if something's wrong" },
  ];
  return (
    <ul className="mt-6 space-y-2.5 text-[13px] text-ink-muted lg:px-1">
      {items.map(({ icon: Icon, text }) => (
        <li key={text} className="flex items-center gap-2.5">
          <Icon className="h-4 w-4 shrink-0 text-brand" aria-hidden />
          {text}
        </li>
      ))}
    </ul>
  );
}

function PaymentChoice({
  active,
  onClick,
  method,
}: {
  active: boolean;
  onClick: () => void;
  method: (typeof PAYMENT_METHODS)[number];
}) {
  const { locale } = useLocale();
  const chip = "inline-flex h-7 items-center justify-center rounded-md bg-white px-2 ring-1 ring-ink/10";
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(choiceCls(active), "flex flex-col items-start gap-3 px-4 py-4 pr-11")}
    >
      <SelectedMark active={active} />
      <span>
        <span className={cn("block text-sm font-medium", active && "text-brand")}>{method.title}</span>
        <span className="mt-0.5 block text-xs text-ink-soft">{method.desc[locale]}</span>
      </span>
      <span className="flex flex-wrap items-center gap-1.5">
        {method.logos.map((l) => (
          <span key={l.src} className={chip}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={assetUrl(l.src)} alt={l.alt} className="h-3.5 w-auto max-w-[52px] object-contain" />
          </span>
        ))}
        {method.key === "COD" && (
          <span className={cn(chip, "gap-1.5 text-[11px] font-medium text-ink")}>
            <Banknote className="h-3.5 w-3.5 text-brand" aria-hidden />
            {locale === "id" ? "Tunai" : "Cash"}
          </span>
        )}
        {method.more ? <span className="text-[11px] tabular-nums text-ink-soft">+{method.more}</span> : null}
      </span>
    </button>
  );
}

/** Shared card look for shipping and payment choices: blush + plum when selected. */
const choiceCls = (active: boolean) =>
  cn(
    "relative w-full rounded-xl border text-left transition-[border-color,background-color,box-shadow] duration-300 ease-out-quart",
    active
      ? "border-brand bg-brand-tint shadow-[inset_0_0_0_1px_var(--brand)]"
      : "border-line bg-paper hover:border-brand/40 hover:bg-brand-tint/40",
  );

function SelectedMark({ active }: { active: boolean }) {
  return (
    <span
      aria-hidden
      className={cn(
        "absolute right-3 top-3 inline-flex h-5 w-5 items-center justify-center rounded-full border transition-all duration-300 ease-out-quart",
        active ? "border-brand bg-brand text-paper" : "border-line bg-paper text-transparent",
      )}
    >
      <Check className="h-3 w-3" strokeWidth={3} />
    </span>
  );
}

function Row({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="flex items-center justify-between">
      <dt className={accent ? "text-brand" : "text-ink-muted"}>{label}</dt>
      <dd className={cn("tabular-nums", accent && "text-brand")}>{value}</dd>
    </div>
  );
}

/** Signed in: who and which tier. Guest: an invitation to sign in for the member price. */
function MemberStrip({ member }: { member: CheckoutMember | null }) {
  const { locale } = useLocale();
  const id = locale === "id";
  if (member) {
    return (
      <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl bg-brand-tint/60 px-4 py-3 text-sm">
        <span className="rounded-full bg-brand px-2.5 py-0.5 text-xs font-medium text-paper">{TIER_LABEL[member.perk.tier]}</span>
        <span className="text-ink">
          {id ? `Masuk sebagai ${member.name.split(" ")[0]}.` : `Signed in as ${member.name.split(" ")[0]}.`}{" "}
          <span className="text-ink-muted">
            {member.perk.pct > 0 || member.perk.freeShipMin !== null
              ? id
                ? "Benefit membermu otomatis dihitung."
                : "Your member benefit is applied automatically."
              : id
                ? "Pesanan ini dihitung untuk naik tingkat."
                : "This order counts toward your next tier."}
          </span>
        </span>
      </div>
    );
  }
  return (
    <p className="mt-5 rounded-xl border border-line px-4 py-3 text-sm text-ink-muted">
      {id ? "Punya akun member? " : "Have a member account? "}
      <Link href="/account/login?next=/checkout" className="text-brand link-underline">
        {id ? "Masuk" : "Sign in"}
      </Link>
      {id ? " untuk harga member, atau " : " for member pricing, or "}
      <Link href="/account/register" className="text-brand link-underline">
        {id ? "daftar gratis" : "join free"}
      </Link>
      {id ? ". Bisa juga lanjut tanpa akun." : ". You can also continue as a guest."}
    </p>
  );
}
