"use client";

import { ArrowUpRight, Sparkles } from "lucide-react";
import { useLocale } from "@/lib/locale-provider";
import { PageHeader } from "@/components/products/page-header";
import { Reveal } from "@/components/common/scroll-reveal";
import { ParallaxImage } from "@/components/common/parallax";
import { assetUrl } from "@/lib/assets";
import { cn, formatIDR } from "@/lib/utils";
import { CtaLink } from "@/components/common/cta-link";
import { pick, type L } from "@/lib/pages/schema";
import { fillPrice, type VisionContent } from "@/lib/pages/vision";

export function VisionView({ content: p, minPrice }: { content: VisionContent; minPrice: number | null }) {
  const { locale } = useLocale();
  const t = (v: L) => pick(v, locale);
  const price = minPrice ? formatIDR(minPrice) : null;
  const c = {
    eyebrow: t(p.header.eyebrow),
    title: [t(p.header.titleTop), t(p.header.titleBottom)],
    subtitle: t(p.header.subtitle),
    missionEyebrow: t(p.mission.eyebrow),
    mission: t(p.mission.quote),
    missionNote: t(p.mission.note),
    visionEyebrow: t(p.vision.eyebrow),
    visionTitle: t(p.vision.title),
    visionLead: t(p.vision.lead),
    closeTitle: [t(p.close.titleTop), t(p.close.titleBottom)],
    closeBody: t(p.close.body),
    primary: { label: t(p.close.primaryLabel), href: p.close.primaryHref },
    secondary: { label: t(p.close.secondaryLabel), href: p.close.secondaryHref },
  };
  const pillars = p.vision.pillars.map((x) => ({
    kicker: t(x.kicker),
    title: t(x.title),
    body: fillPrice(t(x.body), price),
    image: assetUrl(x.image),
  }));

  return (
    <>
      <PageHeader eyebrow={c.eyebrow} title={[...c.title]} subtitle={c.subtitle} />

      {/* Mission: the one line everything else serves */}
      <section className="relative overflow-hidden bg-brand text-paper">
        <span
          aria-hidden
          className="pointer-events-none absolute -right-10 -top-24 select-none font-display text-[22rem] leading-none text-paper/[0.06] lg:text-[32rem]"
        >
          &ldquo;
        </span>
        <div className="container-bleed relative py-20 lg:py-28">
          <Reveal>
            <figure className="max-w-4xl">
              <figcaption className="eyebrow text-paper/70">{c.missionEyebrow}</figcaption>
              <blockquote className="mt-6">
                <p className="font-display text-[2rem] font-light italic leading-[1.12] tracking-tight text-paper balance sm:text-5xl lg:text-6xl">
                  &ldquo;{c.mission}&rdquo;
                </p>
              </blockquote>
              <p className="mt-8 text-sm text-paper/70">{c.missionNote}</p>
            </figure>
          </Reveal>
        </div>
      </section>

      {/* Vision: four promises, alternating photo and text */}
      <section className="container-bleed py-20 lg:py-28">
        <Reveal className="grid grid-cols-1 gap-x-12 gap-y-4 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-6">
            <div className="eyebrow text-brand">{c.visionEyebrow}</div>
            <h2 className="mt-4 font-display text-4xl tracking-tight balance md:text-5xl">{c.visionTitle}</h2>
          </div>
          <p className="max-w-prose leading-relaxed text-ink-muted pretty lg:col-span-5 lg:col-start-8">{c.visionLead}</p>
        </Reveal>

        <ol className="mt-14 space-y-14 lg:mt-20 lg:space-y-20">
          {pillars.map((p, i) => {
            const flip = i % 2 === 1;
            return (
              <li key={i} className="grid grid-cols-1 items-center gap-x-12 gap-y-6 lg:grid-cols-12 xl:gap-x-20">
                <Reveal className={cn("lg:col-span-6", flip && "lg:order-2 lg:col-start-7")}>
                  <ParallaxImage
                    src={p.image}
                    className="aspect-[3/2] overflow-hidden rounded-3xl bg-bone"
                    speed={0.18}
                  />
                </Reveal>
                <Reveal
                  delay={0.06}
                  className={cn("lg:col-span-5", flip ? "lg:order-1 lg:col-start-1" : "lg:col-start-8")}
                >
                  <div className="flex items-center gap-3">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-brand font-display text-base tabular-nums text-paper">
                      {i + 1}
                    </span>
                    <span className="eyebrow text-brand">{p.kicker}</span>
                  </div>
                  <h3 className="mt-5 font-display text-3xl tracking-tight balance md:text-4xl">{p.title}</h3>
                  <p className="mt-4 max-w-prose text-[17px] leading-relaxed text-ink-muted pretty">{p.body}</p>
                </Reveal>
              </li>
            );
          })}
        </ol>
      </section>

      {/* Close */}
      <section className="container-bleed pb-20 lg:pb-28">
        <Reveal>
          <div className="grid grid-cols-1 items-end gap-8 rounded-3xl bg-brand-tint px-6 py-12 sm:px-10 lg:grid-cols-12 lg:px-14 lg:py-16">
            <div className="lg:col-span-7">
              <h2 className="font-display text-4xl leading-[1.02] tracking-tight balance md:text-6xl">
                {c.closeTitle[0]}
                <span className="block font-light italic text-brand">{c.closeTitle[1]}</span>
              </h2>
              <p className="mt-5 max-w-prose leading-relaxed text-ink-muted pretty">{c.closeBody}</p>
            </div>
            <div className="flex flex-wrap gap-3 lg:col-span-5 lg:justify-end">
              <CtaLink href={c.primary.href} variant="primary">
                {c.primary.label}
                <ArrowUpRight className="h-4 w-4" aria-hidden />
              </CtaLink>
              <CtaLink href={c.secondary.href} variant="secondary">
                <Sparkles className="h-4 w-4" aria-hidden />
                {c.secondary.label}
              </CtaLink>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
