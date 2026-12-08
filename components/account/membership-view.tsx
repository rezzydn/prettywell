"use client";

import Link from "next/link";
import { useLocale } from "@/lib/locale-provider";
import { PageHeader } from "@/components/products/page-header";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/common/scroll-reveal";

const tiers = {
  id: [
    {
      name: "Teman",
      price: "Gratis",
      tag: "Otomatis untuk semua akun",
      perks: [
        "5% diskon di pembelian pertama",
        "Akses ke promo bulanan",
        "Konsultasi gratis dengan beauty advisor",
      ],
    },
    {
      name: "Loyal",
      price: "Setelah 3 transaksi",
      tag: "Naik otomatis",
      perks: [
        "10% diskon di seluruh produk",
        "Free ongkir di pembelian min Rp 200.000",
        "Early access ke peluncuran produk baru",
      ],
    },
    {
      name: "Inner Circle",
      price: "Undangan",
      tag: "Hanya untuk pembeli aktif",
      perks: [
        "Hingga 25% diskon eksklusif",
        "Hadiah kecil di bulan ulang tahunmu",
        "Beta-test produk sebelum diluncurkan",
      ],
    },
  ],
  en: [
    {
      name: "Friend",
      price: "Free",
      tag: "Automatic for every account",
      perks: ["5% off your first order", "Access to monthly promos", "Free beauty advisor consult"],
    },
    {
      name: "Loyal",
      price: "After 3 orders",
      tag: "Auto-upgrade",
      perks: [
        "10% off across the catalog",
        "Free shipping over Rp 200,000",
        "Early access to new launches",
      ],
    },
    {
      name: "Inner Circle",
      price: "By invite",
      tag: "Active customers only",
      perks: ["Up to 25% exclusive discount", "A small gift in your birthday month", "Beta-test products before launch"],
    },
  ],
};

export function MembershipView() {
  const { locale } = useLocale();
  const items = tiers[locale];
  return (
    <>
      <PageHeader
        eyebrow={locale === "id" ? "Membership" : "Membership"}
        title={
          locale === "id"
            ? ["Naik kelas", "tanpa naik", "harga."]
            : ["Level up,", "without paying", "more."]
        }
        subtitle={
          locale === "id"
            ? "Kami buat membership yang adil: makin sering kamu pakai Prettywell, makin banyak yang kamu hemat. Tidak ada biaya tahunan, tidak ada syarat tersembunyi."
            : "We made a fair membership: the more you use Prettywell, the more you save. No annual fee, no hidden terms."
        }
      />

      <section className="container-bleed py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 border-t border-l border-line">
          {items.map((tier, i) => (
            <Reveal
              key={tier.name}
              delay={i * 0.05}
              className="border-b border-r border-line p-8 lg:p-10 flex flex-col"
            >
              <div className="eyebrow text-ink-soft">{tier.tag}</div>
              <div className="mt-2 font-display text-4xl tracking-tight">{tier.name}</div>
              <div className="mt-1 text-sm text-brand">{tier.price}</div>

              <ul className="mt-8 space-y-3 text-sm text-ink-muted flex-1">
                {tier.perks.map((p, j) => (
                  <li key={j} className="flex gap-3">
                    <span className="mt-1 inline-block h-1.5 w-1.5 rounded-full bg-brand shrink-0" />
                    <span className="leading-relaxed">{p}</span>
                  </li>
                ))}
              </ul>
            </Reveal>
          ))}
        </div>

        <div className="mt-12 flex flex-col sm:flex-row gap-4">
          <Button asChild size="lg">
            <Link href="/account/register">{locale === "id" ? "Daftar gratis" : "Sign up free"}</Link>
          </Button>
          <Button asChild variant="ghost" size="lg">
            <Link href="/contact">{locale === "id" ? "Tanya kami" : "Ask us"}</Link>
          </Button>
        </div>
      </section>
    </>
  );
}
