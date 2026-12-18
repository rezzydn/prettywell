"use client";

import { ArrowUpRight, MapPin, MessageCircle, Navigation } from "lucide-react";
import { assetUrl } from "@/lib/assets";
import { useLocale } from "@/lib/locale-provider";
import { useSiteContact } from "@/components/common/site-contact";
import { waLink } from "@/lib/site-chrome";
import { PageHeader } from "@/components/products/page-header";
import { Reveal } from "@/components/common/scroll-reveal";
import { ParallaxImage } from "@/components/common/parallax";
import { CtaLink } from "@/components/common/cta-link";
import { pick, type L } from "@/lib/pages/schema";
import { COUNT_TOKEN, type StoreEntry, type StoresContent } from "@/lib/pages/stores";


/** The store's own Maps link, else a Google Maps search for its name and address (no API key). */
const directions = (s: StoreEntry) =>
  s.mapsUrl ||
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${s.name}, ${s.address}`)}`;

export function StoresView({ content: p }: { content: StoresContent }) {
  const { locale } = useLocale();
  const { whatsapp } = useSiteContact();
  const wa = (text: string) => waLink(whatsapp, text);
  const id = locale === "id";
  const t = (v: L) => pick(v, locale);
  const stores = p.list.stores;

  const c = {
    eyebrow: t(p.header.eyebrow),
    title: [t(p.header.titleTop), t(p.header.titleBottom)],
    subtitle: t(p.header.subtitle).split(COUNT_TOKEN).join(String(stores.length)),
    directions: id ? "Petunjuk arah" : "Directions",
    askStock: id ? "Tanya stok" : "Ask about stock",
    askStockMsg: (n: string) =>
      id ? `Halo Prettywell, saya mau tanya stok produk di ${n}.` : `Hi Prettywell, I'd like to check product stock at ${n}.`,
    landmark: id ? "Patokan" : "Landmark",
    empty: id ? "Daftar toko sedang diperbarui. Tanya kami di WhatsApp untuk toko terdekat." : "Our store list is being updated. Ask us on WhatsApp for the nearest one.",
    stockNote: t(p.list.stockNote),
    noCityEyebrow: t(p.close.eyebrow),
    noCityTitle: [t(p.close.titleTop), t(p.close.titleBottom)],
    online: t(p.close.primaryLabel),
    onlineHref: p.close.primaryHref,
    onlineNote: t(p.close.promoNote),
    promoCode: p.close.promoCode,
    suggest: t(p.close.suggestLabel),
    suggestMsg: id
      ? "Halo Prettywell, saya mau usul toko offline di kota saya: "
      : "Hi Prettywell, I'd like to suggest an offline store in my city: ",
  };

  return (
    <>
      <PageHeader eyebrow={c.eyebrow} title={[...c.title]} subtitle={c.subtitle} />

      <section className="container-bleed pt-10 pb-16 lg:pt-14 lg:pb-20">
        {stores.length === 0 && <p className="max-w-xl leading-relaxed text-ink-muted pretty">{c.empty}</p>}
        <ul className="grid grid-cols-1 gap-x-8 gap-y-14 md:grid-cols-2">
          {stores.map((s, i) => {
            const landmark = t(s.landmark);
            return (
              <li key={i}>
                <Reveal delay={i * 0.06}>
                  <article>
                    <div className="relative">
                      {s.image ? (
                        <ParallaxImage
                          src={assetUrl(s.image)}
                          alt={s.name}
                          className="aspect-[4/3] overflow-hidden rounded-3xl bg-bone"
                          speed={0.16}
                        />
                      ) : (
                        <div className="flex aspect-[4/3] items-center justify-center rounded-3xl bg-brand-tint" aria-hidden>
                          <MapPin className="h-10 w-10 text-brand/40" strokeWidth={1.25} />
                        </div>
                      )}
                      {s.area && (
                        <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-paper/95 px-3 py-1.5 text-xs font-medium text-ink">
                          <MapPin className="h-3.5 w-3.5 text-brand" aria-hidden />
                          {s.area}
                        </span>
                      )}
                    </div>

                    <h2 className="mt-6 font-display text-3xl tracking-tight md:text-4xl">{s.name}</h2>
                    <p className="mt-3 max-w-prose leading-relaxed text-ink-muted pretty">{s.address}</p>
                    {landmark && (
                      <p className="mt-2 text-sm text-ink">
                        <span className="text-ink-soft">{c.landmark}:</span> {landmark}
                      </p>
                    )}

                    <div className="mt-6 flex flex-wrap gap-3">
                      <a
                        href={directions(s)}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="inline-flex h-11 items-center gap-2 rounded-full bg-brand px-5 text-sm font-medium text-paper transition-colors duration-200 hover:bg-brand-ink"
                      >
                        <Navigation className="h-4 w-4" aria-hidden />
                        {c.directions}
                      </a>
                      <a
                        href={wa(c.askStockMsg(s.name))}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="inline-flex h-11 items-center gap-2 rounded-full border border-ink/15 px-5 text-sm font-medium text-ink transition-colors duration-200 hover:border-brand hover:text-brand"
                      >
                        <MessageCircle className="h-4 w-4" aria-hidden />
                        {c.askStock}
                      </a>
                    </div>
                  </article>
                </Reveal>
              </li>
            );
          })}
        </ul>

        <p className="mt-12 max-w-xl text-sm text-ink-soft pretty">{c.stockNote}</p>
      </section>

      {/* Not in your city: two concrete next steps */}
      <section className="container-bleed pb-20 lg:pb-28">
        <Reveal>
          <div className="grid grid-cols-1 items-end gap-8 rounded-3xl bg-brand-tint px-6 py-12 sm:px-10 lg:grid-cols-12 lg:px-14 lg:py-16">
            <div className="lg:col-span-6">
              <div className="eyebrow text-brand">{c.noCityEyebrow}</div>
              <h2 className="mt-4 font-display text-4xl leading-[1.02] tracking-tight balance md:text-6xl">
                {c.noCityTitle[0]}
                <span className="block font-light italic text-brand">{c.noCityTitle[1]}</span>
              </h2>
              {c.promoCode && (
                <p className="mt-5 flex flex-wrap items-center gap-2 text-ink-muted">
                  {c.onlineNote}
                  <span className="rounded-full border border-dashed border-brand/50 bg-paper px-3 py-1 font-mono text-sm font-medium tracking-wider text-brand">
                    {c.promoCode}
                  </span>
                </p>
              )}
            </div>
            <div className="flex flex-wrap gap-3 lg:col-span-6 lg:justify-end">
              <CtaLink href={c.onlineHref} variant="primary">
                {c.online}
                <ArrowUpRight className="h-4 w-4" aria-hidden />
              </CtaLink>
              <a
                href={wa(c.suggestMsg)}
                target="_blank"
                rel="noreferrer noopener"
                className="inline-flex h-12 items-center gap-2 rounded-full border border-ink/15 bg-paper px-6 text-sm font-medium text-ink transition-colors duration-200 hover:border-brand hover:text-brand"
              >
                <MessageCircle className="h-4 w-4" aria-hidden />
                {c.suggest}
              </a>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
