"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Banner } from "@/lib/data";
import { useLocale } from "@/lib/locale-provider";
import { Reveal } from "@/components/common/scroll-reveal";
import { ParallaxImage } from "@/components/common/parallax";

export function FeatureBanner({ banner }: { banner: Banner }) {
  const { locale } = useLocale();

  return (
    <section className="bg-brand text-paper relative overflow-hidden">
      <div className="container-bleed py-16 lg:py-24">
        <div className="grid grid-cols-12 gap-x-6 gap-y-10 items-center">
          <Reveal className="col-span-12 lg:col-span-6 lg:order-2">
            <ParallaxImage
              src={banner.image}
              alt={banner.title[locale].replace(/\s+/g, " ")}
              className="aspect-square w-full max-w-[560px] mx-auto lg:mr-0 bg-paper"
              fit="contain"
            />
          </Reveal>

          <div className="col-span-12 lg:col-span-6 lg:pr-10">
            <Reveal>
              <div className="eyebrow text-paper/70">{banner.eyebrow[locale]}</div>
              <h2 className="mt-4 font-display text-4xl md:text-6xl lg:text-7xl leading-[0.95] tracking-tight whitespace-pre-line text-paper">
                {banner.title[locale]}
              </h2>
              <p className="mt-7 text-paper/80 max-w-md leading-relaxed">
                {banner.body[locale]}
              </p>
              <Link
                href={banner.ctaHref}
                className="mt-8 inline-flex items-center gap-2 bg-peach text-ink px-7 py-4 text-sm font-medium hover:brightness-95 transition"
              >
                {banner.cta[locale]}
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
