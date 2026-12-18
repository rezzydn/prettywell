"use client";

import { useFormState, useFormStatus } from "react-dom";
import { ArrowRight, MessageCircle } from "lucide-react";
import { useLocale } from "@/lib/locale-provider";
import { useSiteContact } from "@/components/common/site-contact";
import { waLink } from "@/lib/site-chrome";
import { PageHeader } from "@/components/products/page-header";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { findOrder, type TrackState } from "@/app/(shop)/track/actions";


const copy = {
  id: {
    eyebrow: "Lacak pesanan",
    title: ["Paketmu sudah", "sampai mana?"],
    subtitle: "Masukkan nomor pesanan dan email atau nomor HP yang kamu pakai saat checkout. Nomor resi muncul begitu paket diserahkan ke kurir.",
    number: "Nomor pesanan",
    numberHint: "Tertera di halaman pesanan setelah checkout, contoh PW-261209-K3R3R",
    contact: "Email atau nomor HP",
    submit: "Lihat pesanan",
    pending: "Mencari…",
    errors: {
      missing: "Isi nomor pesanan dan email atau nomor HP.",
      notFound: "Pesanan tidak ditemukan. Cek lagi nomor pesanan dan kontak yang kamu pakai saat checkout.",
      server: "Sedang ada gangguan. Coba lagi sebentar lagi.",
    },
    marketplace: "Belanja lewat Shopee, Tokopedia, atau TikTok Shop? Lacak paketnya dari aplikasi tempat kamu membeli.",
    help: "Tidak menemukan nomor pesananmu?",
    chat: "Tanya kami di WhatsApp",
    wa: "Halo Prettywell, saya mau cek status pesanan saya.",
  },
  en: {
    eyebrow: "Track an order",
    title: ["Where's my", "parcel?"],
    subtitle: "Enter your order number and the email or phone number you used at checkout. The tracking number appears once the parcel is with the courier.",
    number: "Order number",
    numberHint: "Shown on your order page after checkout, e.g. PW-261209-K3R3R",
    contact: "Email or phone number",
    submit: "View order",
    pending: "Searching…",
    errors: {
      missing: "Enter your order number and your email or phone number.",
      notFound: "We couldn't find that order. Check the order number and the contact you used at checkout.",
      server: "Something went wrong on our side. Please try again shortly.",
    },
    marketplace: "Bought on Shopee, Tokopedia or TikTok Shop? Track it in the app you ordered from.",
    help: "Can't find your order number?",
    chat: "Ask us on WhatsApp",
    wa: "Hi Prettywell, I'd like to check on my order.",
  },
} as const;

export function TrackView() {
  const { locale } = useLocale();
  const { whatsapp } = useSiteContact();
  const c = copy[locale];
  const [state, action] = useFormState<TrackState, FormData>(findOrder, null);

  return (
    <>
      <PageHeader eyebrow={c.eyebrow} title={[...c.title]} subtitle={c.subtitle} />

      <section className="container-bleed pb-20 pt-4 lg:pb-28">
        <div className="grid grid-cols-12 gap-x-6 gap-y-10">
          <form action={action} noValidate className="col-span-12 space-y-6 lg:col-span-6">
            <label className="block">
              <span className="eyebrow mb-1 block text-ink-soft">{c.number}</span>
              <Input
                name="number"
                required
                autoComplete="off"
                autoCapitalize="characters"
                spellCheck={false}
                placeholder="PW-"
                className="font-mono uppercase tracking-wide"
              />
              <span className="mt-1.5 block text-xs text-ink-soft">{c.numberHint}</span>
            </label>
            <label className="block">
              <span className="eyebrow mb-1 block text-ink-soft">{c.contact}</span>
              <Input name="contact" required autoComplete="email" inputMode="email" />
            </label>

            {state?.error && (
              <p role="alert" className="text-sm text-brand">
                {c.errors[state.error]}
              </p>
            )}
            <Submit label={c.submit} pending={c.pending} />
          </form>

          <aside className="col-span-12 space-y-6 text-sm leading-relaxed text-ink-muted lg:col-span-5 lg:col-start-8">
            <p className="max-w-sm">{c.marketplace}</p>
            <div className="border-t border-line pt-6">
              <p className="text-ink">{c.help}</p>
              <a
                href={waLink(whatsapp, c.wa)}
                target="_blank"
                rel="noreferrer noopener"
                className="mt-2 inline-flex items-center gap-2 text-brand link-underline"
              >
                <MessageCircle className="h-4 w-4" aria-hidden />
                {c.chat}
              </a>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}

function Submit({ label, pending: pendingLabel }: { label: string; pending: string }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" size="lg" disabled={pending}>
      {pending ? pendingLabel : label}
      {!pending && <ArrowRight className="h-4 w-4" aria-hidden />}
    </Button>
  );
}
