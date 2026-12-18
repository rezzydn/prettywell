"use client";

import { ArrowUpRight, MessageCircle } from "lucide-react";
import { useLocale } from "@/lib/locale-provider";
import { PageHeader } from "@/components/products/page-header";
import { Reveal } from "@/components/common/scroll-reveal";
import { Parallax } from "@/components/common/parallax";
import { assetUrl } from "@/lib/assets";
import { CtaLink, isWhatsApp } from "@/components/common/cta-link";
import { pick, type L } from "@/lib/pages/schema";
import type { AboutContent } from "@/lib/pages/about";

export function AboutView({ content: p }: { content: AboutContent }) {
  const { locale } = useLocale();
  const t = (v: L) => pick(v, locale);
  const c = {
    eyebrow: t(p.header.eyebrow),
    title: [t(p.header.titleTop), t(p.header.titleBottom)],
    subtitle: t(p.header.subtitle),
    image: assetUrl(p.showcase.image),
    imageAlt: t(p.showcase.alt),
    storyEyebrow: t(p.story.eyebrow),
    storyTitle: t(p.story.title),
    timeline: p.story.timeline.map((s) => ({ when: t(s.when), title: t(s.title), body: t(s.body) })),
    quote: t(p.quote.quote),
    quoteName: p.quote.name,
    quoteRole: t(p.quote.role),
    initials: p.quote.initials.slice(0, 3),
    valuesEyebrow: t(p.values.eyebrow),
    valuesTitle: t(p.values.title),
    values: p.values.items.map((v) => ({ title: t(v.title), body: t(v.body) })),
    closeTitle: [t(p.close.titleTop), t(p.close.titleBottom)],
    closeBody: t(p.close.body),
    primary: { label: t(p.close.primaryLabel), href: p.close.primaryHref },
    secondary: { label: t(p.close.secondaryLabel), href: p.close.secondaryHref },
  };

  return (
    <>
      <PageHeader eyebrow={c.eyebrow} title={[...c.title]} subtitle={c.subtitle} />

      {/* The range today: a wide, slowly drifting showcase */}
      <section aria-label={c.imageAlt} className="overflow-hidden bg-paper">
        <div className="container-bleed pt-10 lg:pt-14">
          <div className="relative overflow-hidden rounded-3xl bg-brand-tint">
            <div
              aria-hidden
              className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2"
              style={{ background: "radial-gradient(60% 80% at 50% 100%, oklch(86% 0.13 140 / 0.35), transparent 70%)" }}
            />
            <Parallax speed={0.25} className="relative mx-auto max-w-5xl px-6 pt-8 sm:px-10 sm:pt-12">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={c.image}
                alt={c.imageAlt}
                loading="lazy"
                className="block h-auto w-full select-none drop-shadow-[0_30px_50px_rgba(20,12,30,0.18)]"
                draggable={false}
              />
            </Parallax>
          </div>
        </div>
      </section>

      {/* Journey: three dated steps on a line */}
      <section className="container-bleed py-20 lg:py-28">
        <div className="grid grid-cols-1 gap-x-12 gap-y-10 lg:grid-cols-12">
          <Reveal className="lg:col-span-4">
            <div className="lg:sticky lg:top-32">
              <div className="eyebrow text-brand">{c.storyEyebrow}</div>
              <h2 className="mt-4 font-display text-4xl tracking-tight balance md:text-5xl">{c.storyTitle}</h2>
            </div>
          </Reveal>

          <ol className="relative lg:col-span-7 lg:col-start-6">
            {/* the line */}
            <span aria-hidden className="absolute bottom-3 left-[7px] top-3 w-px bg-line" />
            {c.timeline.map((step, i) => (
              <li key={i} className="relative pb-12 pl-10 last:pb-0">
                <span
                  aria-hidden
                  className={
                    i === c.timeline.length - 1
                      ? "absolute left-0 top-1.5 h-[15px] w-[15px] rounded-full bg-brand ring-4 ring-brand-tint"
                      : "absolute left-0 top-1.5 h-[15px] w-[15px] rounded-full border-2 border-brand bg-paper"
                  }
                />
                <Reveal delay={0.05 + i * 0.06}>
                  <p className="eyebrow tabular-nums text-brand">{step.when}</p>
                  <h3 className="mt-2 font-display text-2xl tracking-tight md:text-3xl">{step.title}</h3>
                  <p className="mt-3 max-w-prose leading-relaxed text-ink-muted pretty">{step.body}</p>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Founder: the line the brand is built on */}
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
              <blockquote>
                <p className="font-display text-[2rem] font-light italic leading-[1.12] tracking-tight balance sm:text-5xl lg:text-6xl">
                  &ldquo;{c.quote}&rdquo;
                </p>
              </blockquote>
              <figcaption className="mt-10 flex items-center gap-4">
                <span
                  aria-hidden
                  className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-paper font-display text-lg text-brand"
                >
                  {c.initials}
                </span>
                <span>
                  <span className="block font-medium">{c.quoteName}</span>
                  <span className="block text-sm text-paper/70">{c.quoteRole}</span>
                </span>
              </figcaption>
            </figure>
          </Reveal>
        </div>
      </section>

      {/* Values */}
      <section className="container-bleed py-20 lg:py-28">
        <Reveal className="max-w-2xl">
          <div className="eyebrow text-brand">{c.valuesEyebrow}</div>
          <h2 className="mt-4 font-display text-4xl tracking-tight balance md:text-5xl">{c.valuesTitle}</h2>
        </Reveal>
        <ol className="mt-12 grid grid-cols-1 border-t border-line md:grid-cols-3 md:border-t-0">
          {c.values.map((v, i) => (
            <li key={i} className="border-b border-line py-8 md:border-b-0 md:border-t md:py-0 md:pr-10 md:pt-8">
              <Reveal delay={0.05 + i * 0.06}>
                <span className="font-display text-6xl leading-none text-brand/25 tabular-nums">{i + 1}</span>
                <h3 className="mt-4 font-display text-2xl tracking-tight">{v.title}</h3>
                <p className="mt-3 max-w-prose leading-relaxed text-ink-muted pretty">{v.body}</p>
              </Reveal>
            </li>
          ))}
        </ol>
      </section>

      {/* Close: the promise, and the two next steps */}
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
                {isWhatsApp(c.secondary.href) && <MessageCircle className="h-4 w-4" aria-hidden />}
                {c.secondary.label}
              </CtaLink>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
