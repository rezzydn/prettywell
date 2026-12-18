"use client";

import Link from "next/link";
import { useFormState } from "react-dom";
import { ArrowRight, Check, LogOut, Mail } from "lucide-react";
import type { MemberTier } from "@prisma/client";
import { useLocale } from "@/lib/locale-provider";
import { Input } from "@/components/ui/input";
import { formatIDR, cn } from "@/lib/utils";
import { TIER_LABEL, perkLines, type MemberPerk } from "@/lib/membership";
import { AuthField, FormMessage, SubmitButton, invalid } from "@/components/account/form-bits";
import {
  changeCustomerPassword,
  logoutCustomer,
  resendVerification,
  updateCustomerProfile,
  type AccountState,
} from "@/app/(shop)/account/actions";

export type AccountOrder = { id: string; number: string; createdAt: string; status: string; tone: string; total: number; items: string[] };

export type AccountData = {
  name: string;
  email: string;
  phone: string;
  emailVerified: boolean;
  emailReady: boolean;
  purchases: number;
  spend: number;
  perk: MemberPerk;
  loyalAfter: number;
  nextTier: { name: string; remaining: number; perk: string[] } | null;
  orders: AccountOrder[];
  notice: string | null;
};

const TIER_TONE: Record<MemberTier, string> = {
  TEMAN: "bg-brand-tint text-brand",
  LOYAL: "bg-brand text-paper",
  INNER_CIRCLE: "bg-ink text-paper",
};

export function AccountView({ data }: { data: AccountData }) {
  const { locale } = useLocale();
  const id = locale === "id";
  const first = data.name.split(" ")[0];
  const perks = perkLines(data.perk);

  return (
    <section className="container-bleed pb-20 pt-10 lg:pb-28 lg:pt-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="eyebrow text-brand">{id ? "Akun saya" : "My account"}</div>
          <h1 className="mt-2 font-display text-4xl tracking-tight md:text-6xl">
            {id ? `Halo, ${first}.` : `Hi, ${first}.`}
          </h1>
        </div>
        <form action={logoutCustomer}>
          <button type="submit" className="inline-flex min-h-11 items-center gap-2 text-sm text-ink-soft transition-colors hover:text-ink">
            <LogOut className="h-4 w-4" aria-hidden />
            {id ? "Keluar" : "Sign out"}
          </button>
        </form>
      </div>

      {data.notice && (
        <div className="mt-6 max-w-2xl">
          <FormMessage ok>{data.notice}</FormMessage>
        </div>
      )}

      {/* Membership: the tier is the headline, progress right under it. */}
      <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <div className="rounded-3xl bg-brand p-7 text-paper md:p-10">
          <div className="flex flex-wrap items-center gap-3">
            <span className="eyebrow text-paper/75">{id ? "Tingkat member" : "Member tier"}</span>
            <span className={cn("rounded-full px-3 py-1 text-xs font-medium", data.perk.tier === "TEMAN" ? "bg-paper text-brand" : "bg-paper/15 text-paper")}>
              {TIER_LABEL[data.perk.tier]}
            </span>
          </div>
          <p className="mt-5 font-display text-3xl leading-tight tracking-tight md:text-4xl">
            {perks.length
              ? id
                ? "Benefitmu sekarang"
                : "Your benefits now"
              : id
                ? "Terima kasih sudah belanja."
                : "Thanks for shopping with us."}
          </p>
          {perks.length > 0 && (
            <ul className="mt-5 space-y-2.5">
              {perks.map((p) => (
                <li key={p} className="flex gap-3 text-paper/90">
                  <Check className="mt-1 h-4 w-4 shrink-0" aria-hidden />
                  {p}
                </li>
              ))}
            </ul>
          )}
          <p className="mt-6 text-sm text-paper/75">
            {id ? "Dipakai otomatis saat checkout selama kamu masuk ke akun." : "Applied automatically at checkout while you're signed in."}
          </p>
        </div>

        <div className="rounded-3xl border border-line bg-paper p-7 md:p-10">
          <div className="eyebrow text-ink-soft">{id ? "Perjalananmu" : "Your progress"}</div>
          <dl className="mt-5 grid grid-cols-2 gap-6">
            <div>
              <dt className="text-sm text-ink-muted">{id ? "Pembelian" : "Purchases"}</dt>
              <dd className="mt-1 font-display text-4xl tabular-nums">{data.purchases}</dd>
            </div>
            <div>
              <dt className="text-sm text-ink-muted">{id ? "Total belanja" : "Total spent"}</dt>
              <dd className="mt-1 font-display text-2xl tabular-nums">{formatIDR(data.spend)}</dd>
            </div>
          </dl>
          {data.nextTier ? (
            <div className="mt-7">
              <div className="flex items-baseline justify-between text-sm">
                <span className="text-ink">
                  {id
                    ? `${data.nextTier.remaining} pembelian lagi ke ${data.nextTier.name}`
                    : `${data.nextTier.remaining} more ${data.nextTier.remaining === 1 ? "purchase" : "purchases"} to ${data.nextTier.name}`}
                </span>
                <span className="tabular-nums text-ink-soft">
                  {data.purchases}/{data.loyalAfter}
                </span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-bone" aria-hidden>
                <div className="h-full rounded-full bg-brand" style={{ width: `${Math.min(100, (data.purchases / data.loyalAfter) * 100)}%` }} />
              </div>
              {data.nextTier.perk.length > 0 && (
                <p className="mt-3 text-sm text-ink-muted">
                  {id ? "Di sana kamu dapat: " : "There you get: "}
                  {data.nextTier.perk.map((p) => p.charAt(0).toLowerCase() + p.slice(1)).join(", ")}.
                </p>
              )}
            </div>
          ) : (
            <p className="mt-7 text-sm text-ink-muted">
              {data.perk.tier === "INNER_CIRCLE"
                ? id
                  ? "Kamu di tingkat tertinggi. Terima kasih sudah jadi bagian dari Inner Circle."
                  : "You're at the top tier. Thank you for being part of the Inner Circle."
                : id
                  ? "Inner Circle dipilih langsung oleh tim kami untuk pembeli paling aktif."
                  : "Inner Circle members are chosen by our team from our most active customers."}
            </p>
          )}
          <Link href="/membership" className="mt-6 inline-flex items-center gap-1.5 text-sm text-brand link-underline">
            {id ? "Tentang membership" : "About membership"}
          </Link>
        </div>
      </div>

      {!data.emailVerified && <VerifyNotice email={data.email} emailReady={data.emailReady} />}

      {/* Recent orders */}
      <div className="mt-14">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="font-display text-3xl tracking-tight">{id ? "Pesanan terbaru" : "Recent orders"}</h2>
          {data.orders.length > 0 && (
            <Link href="/account/orders" className="tap text-sm text-brand link-underline">
              {id ? "Semua pesanan" : "All orders"}
            </Link>
          )}
        </div>
        {data.orders.length ? (
          <OrderList orders={data.orders} />
        ) : (
          <div className="mt-6 rounded-2xl border border-line p-8">
            <p className="text-ink-muted">
              {id ? "Belum ada pesanan di akun ini." : "No orders on this account yet."}
            </p>
            <Link href="/products" className="mt-4 inline-flex items-center gap-1.5 text-sm text-brand link-underline">
              {id ? "Lihat produk" : "Browse products"}
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>
        )}
      </div>

      <div className="mt-14 grid grid-cols-1 gap-10 lg:grid-cols-2">
        <ProfileForm name={data.name} email={data.email} phone={data.phone} />
        <PasswordForm />
      </div>
    </section>
  );
}

export function OrderList({ orders }: { orders: AccountOrder[] }) {
  const { locale } = useLocale();
  return (
    <ul className="mt-6 divide-y divide-line border-y border-line">
      {orders.map((o) => (
        <li key={o.id}>
          <Link href={`/order/${o.id}`} className="group grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-6 gap-y-1 py-5 transition-colors hover:bg-bone/40 sm:px-2">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className="font-medium tabular-nums">{o.number}</span>
                <span className={cn("rounded-full px-2.5 py-0.5 text-xs", o.tone)}>{o.status}</span>
              </div>
              <div className="mt-1 truncate text-sm text-ink-muted">{o.items.join(", ")}</div>
              <div className="mt-0.5 text-xs text-ink-soft tabular-nums">{o.createdAt}</div>
            </div>
            <div className="flex items-center gap-3">
              <span className="font-display text-xl tabular-nums">{formatIDR(o.total)}</span>
              <ArrowRight className="h-4 w-4 text-ink-soft transition-transform group-hover:translate-x-0.5" aria-label={locale === "id" ? "Lihat pesanan" : "View order"} />
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}

function VerifyNotice({ email, emailReady }: { email: string; emailReady: boolean }) {
  const { locale } = useLocale();
  const id = locale === "id";
  const [state, action] = useFormState<AccountState>(resendVerification, null);
  return (
    <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 rounded-2xl border border-line bg-bone/40 px-5 py-4">
      <Mail className="h-5 w-5 shrink-0 text-brand" aria-hidden />
      <p className="min-w-0 flex-1 text-sm text-ink">
        {id
          ? `Konfirmasi ${email} supaya pesanan lama dengan email ini ikut tercatat dan dihitung untuk tingkat member.`
          : `Confirm ${email} so past orders with this email are added and count toward your tier.`}
        {state && <span className={cn("mt-1 block", state.ok ? "text-ink-muted" : "text-brand")}>{state.message}</span>}
      </p>
      {emailReady ? (
        <form action={action}>
          <button type="submit" className="inline-flex h-10 items-center rounded-full border border-brand/40 px-4 text-sm text-brand hover:bg-brand-tint">
            {id ? "Kirim link konfirmasi" : "Send confirmation link"}
          </button>
        </form>
      ) : (
        <span className="text-xs text-ink-soft">{id ? "Konfirmasi email segera tersedia." : "Email confirmation is coming soon."}</span>
      )}
    </div>
  );
}

function ProfileForm({ name, email, phone }: { name: string; email: string; phone: string }) {
  const { locale } = useLocale();
  const id = locale === "id";
  const [state, action] = useFormState<AccountState, FormData>(updateCustomerProfile, null);
  const errors = state && !state.ok ? state.errors ?? {} : {};
  return (
    <form action={action} noValidate className="space-y-5">
      <h2 className="font-display text-2xl tracking-tight">{id ? "Profil" : "Profile"}</h2>
      <AuthField id="p-name" label={id ? "Nama lengkap" : "Full name"} error={errors.name}>
        <Input id="p-name" name="name" defaultValue={name} autoComplete="name" maxLength={80} {...invalid("p-name", errors.name)} />
      </AuthField>
      <AuthField id="p-email" label="Email" hint={id ? "Email dipakai untuk masuk dan tidak bisa diubah di sini." : "Your sign-in email can't be changed here."}>
        <Input id="p-email" value={email} readOnly disabled />
      </AuthField>
      <AuthField id="p-phone" label={id ? "Nomor HP" : "Phone"} error={errors.phone}>
        <Input id="p-phone" name="phone" type="tel" inputMode="tel" defaultValue={phone} autoComplete="tel" {...invalid("p-phone", errors.phone)} />
      </AuthField>
      {state && <FormMessage ok={state.ok}>{state.message}</FormMessage>}
      <SubmitButton label={id ? "Simpan profil" : "Save profile"} pendingLabel={id ? "Menyimpan…" : "Saving…"} className="sm:w-auto" />
    </form>
  );
}

function PasswordForm() {
  const { locale } = useLocale();
  const id = locale === "id";
  const [state, action] = useFormState<AccountState, FormData>(changeCustomerPassword, null);
  const errors = state && !state.ok ? state.errors ?? {} : {};
  return (
    <form action={action} noValidate className="space-y-5" key={state?.ok ? state.at : "pw"}>
      <h2 className="font-display text-2xl tracking-tight">{id ? "Ganti password" : "Change password"}</h2>
      <AuthField id="pw-current" label={id ? "Password lama" : "Current password"} error={errors.current}>
        <Input id="pw-current" name="current" type="password" autoComplete="current-password" {...invalid("pw-current", errors.current)} />
      </AuthField>
      <AuthField id="pw-new" label={id ? "Password baru" : "New password"} error={errors.password} hint={id ? "Minimal 8 karakter." : "At least 8 characters."}>
        <Input id="pw-new" name="password" type="password" autoComplete="new-password" minLength={8} {...invalid("pw-new", errors.password)} />
      </AuthField>
      {state && <FormMessage ok={state.ok}>{state.message}</FormMessage>}
      <SubmitButton label={id ? "Ganti password" : "Change password"} pendingLabel={id ? "Menyimpan…" : "Saving…"} className="sm:w-auto" />
    </form>
  );
}
