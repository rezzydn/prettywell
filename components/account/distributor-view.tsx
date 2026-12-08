"use client";

import Link from "next/link";
import { useLocale } from "@/lib/locale-provider";
import { PageHeader } from "@/components/products/page-header";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/common/scroll-reveal";
import { useState } from "react";

const benefits = {
  id: [
    { kicker: "Margin", title: "Hingga 30%", body: "Margin yang adil, tanpa target bulanan yang menyiksa." },
    { kicker: "Modal", title: "Mulai 500rb", body: "Pembelian minimum kami rendah, jadi kamu bisa mulai dari kecil." },
    { kicker: "Dukungan", title: "Konten + brief", body: "Kami sediakan asset siap pakai dan SOP penjualan yang teruji." },
  ],
  en: [
    { kicker: "Margin", title: "Up to 30%", body: "A fair margin, no painful monthly target." },
    { kicker: "Capital", title: "From 500k IDR", body: "Our minimum order is low, so you can start small." },
    { kicker: "Support", title: "Content + brief", body: "We provide ready-to-use assets and the selling playbook our own team uses." },
  ],
};

export function DistributorView() {
  const { locale } = useLocale();
  const list = benefits[locale];
  const [done, setDone] = useState(false);
  return (
    <>
      <PageHeader
        eyebrow={locale === "id" ? "Mitra seller" : "Become a seller"}
        title={
          locale === "id"
            ? ["Jualan dari", "kamar kos,", "rapi & sah."]
            : ["Sell from", "your dorm,", "the right way."]
        }
        subtitle={
          locale === "id"
            ? "Program reseller Prettywell untuk kamu yang ingin penghasilan tambahan, tanpa drama distribusi."
            : "Prettywell's reseller program is for anyone who wants extra income, with no distribution drama."
        }
      />

      <section className="container-bleed py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 border-t border-l border-line mb-16">
          {list.map((b, i) => (
            <Reveal
              key={b.kicker}
              delay={i * 0.04}
              className="border-b border-r border-line p-8 lg:p-10"
            >
              <div className="eyebrow text-brand">{b.kicker}</div>
              <div className="mt-3 font-display text-3xl tracking-tight">{b.title}</div>
              <p className="mt-3 text-sm text-ink-muted leading-relaxed">{b.body}</p>
            </Reveal>
          ))}
        </div>

        <div className="grid grid-cols-12 gap-x-6 gap-y-10">
          <Reveal className="col-span-12 lg:col-span-5">
            <h2 className="font-display text-3xl md:text-4xl tracking-tight balance">
              {locale === "id" ? "Daftar dalam 2 menit." : "Apply in 2 minutes."}
            </h2>
            <p className="mt-4 text-ink-muted leading-relaxed">
              {locale === "id"
                ? "Tim kami akan menghubungi kamu dalam 2 hari kerja, dengan welcome kit, harga, dan SOP."
                : "Our team will contact you within 2 working days, with a welcome kit, prices, and SOP."}
            </p>
            <p className="mt-4 text-sm text-ink-soft">
              {locale === "id" ? "Sudah punya akun?" : "Already have an account?"}{" "}
              <Link href="/account/login" className="text-brand link-underline">
                {locale === "id" ? "Masuk dulu" : "Sign in"}
              </Link>
            </p>
          </Reveal>

          <Reveal className="col-span-12 lg:col-span-7 lg:pl-8" delay={0.05}>
            {done ? (
              <div className="border border-line p-10 bg-bone/40">
                <div className="font-display text-3xl">{locale === "id" ? "Terima kasih sudah daftar." : "Thanks for applying."}</div>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setDone(true);
                }}
                className="space-y-6"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2">
                  <Field label={locale === "id" ? "Nama lengkap" : "Full name"}>
                    <Input required />
                  </Field>
                  <Field label={locale === "id" ? "Asal kota" : "City"}>
                    <Input required />
                  </Field>
                  <Field label="WhatsApp">
                    <Input required />
                  </Field>
                  <Field label="Instagram">
                    <Input placeholder="@..." />
                  </Field>
                </div>
                <Field label={locale === "id" ? "Cerita kenapa kamu cocok" : "Tell us why you're a good fit"}>
                  <textarea
                    required
                    rows={4}
                    className="w-full bg-transparent border-b border-ink/20 py-2 text-sm focus:border-brand outline-none transition-colors resize-none"
                  />
                </Field>
                <Button type="submit" size="lg">
                  {locale === "id" ? "Kirim aplikasi" : "Submit application"}
                </Button>
              </form>
            )}
          </Reveal>
        </div>
      </section>
    </>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="block eyebrow text-ink-soft mb-1">{label}</span>
      {children}
    </label>
  );
}
