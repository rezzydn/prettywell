"use client";

import { Phone } from "lucide-react";
import { stores } from "@/lib/data";
import { assetUrl } from "@/lib/assets";
import { useLocale } from "@/lib/locale-provider";
import { PageHeader } from "@/components/products/page-header";
import { Reveal } from "@/components/common/scroll-reveal";
import { ParallaxImage } from "@/components/common/parallax";

export function StoresView() {
  const { locale } = useLocale();

  return (
    <>
      <PageHeader
        eyebrow={locale === "id" ? "Toko offline" : "Offline stores"}
        title={
          locale === "id"
            ? ["Datangi rak", "kami di kota", "kamu."]
            : ["Visit our shelf", "in your", "city."]
        }
        subtitle={
          locale === "id"
            ? "Coba sebelum kamu beli. Prettywell tersedia di partner store di Jawa Timur. Daftar gerai akan terus bertambah."
            : "Try before you buy. Prettywell is available at our partner stores in East Java. The list keeps growing."
        }
      />
      <section className="container-bleed py-12 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-10 gap-y-14">
          {stores.map((s, i) => (
            <Reveal key={s.name} delay={i * 0.05}>
              <article>
                <ParallaxImage
                  src={assetUrl(s.image)}
                  alt={s.name}
                  className="aspect-[5/4] bg-bone"
                  speed={0.18}
                />

                <div className="mt-6 flex items-baseline justify-between gap-4">
                  <h2 className="font-display text-3xl tracking-tight">{s.name}</h2>
                  <span className="eyebrow text-ink-soft shrink-0">{s.region}</span>
                </div>

                <p className="mt-3 text-sm text-ink-muted leading-relaxed pretty">{s.address}</p>

                <a
                  href={`tel:${s.phone.replace(/\s/g, "")}`}
                  className="mt-5 inline-flex items-center gap-2 text-sm text-ink hover:text-brand transition-colors link-underline tap"
                >
                  <Phone className="h-3.5 w-3.5" />
                  {s.phone}
                </a>
              </article>
            </Reveal>
          ))}
        </div>

        <div className="mt-20 max-w-xl">
          <div className="eyebrow text-brand mb-3">
            {locale === "id" ? "Belum ada di kota kamu?" : "Not in your city yet?"}
          </div>
          <p className="font-display text-2xl md:text-3xl leading-snug balance">
            {locale === "id"
              ? "Pesan langsung dari prettywell.co pakai kode ONGR01 untuk potongan Rp15.000, atau usulkan kotamu lewat halaman kontak."
              : "Order directly from prettywell.co with Rp15,000 off using code ONGR01, or suggest your city via the contact page."}
          </p>
        </div>
      </section>
    </>
  );
}
