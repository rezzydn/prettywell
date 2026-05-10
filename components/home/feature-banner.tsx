"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { banners } from "@/lib/data";
import { useLocale } from "@/lib/locale-provider";
import { Reveal } from "@/components/common/scroll-reveal";

export function FeatureBanner() {
  const { locale } = useLocale();
  const banner = banners[0];

  return (
    <section className="bg-brand text-paper relative overflow-hidden">
      <div className="container-bleed py-16 lg:py-24">
        <div className="grid grid-cols-12 gap-x-6 gap-y-10 items-center">
          <Reveal className="col-span-12 lg:col-span-6 lg:order-2">
            <div className="aspect-[4/5] sm:aspect-[5/4] lg:aspect-square overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={banner.image}
                alt=""
                className="h-full w-full object-cover"
              />
            </div>
          </Reveal>

          <div className="col-span-12 lg:col-span-6 lg:pr-10">
            <Reveal>
              <div className="eyebrow text-paper/70">{banner.eyebrow[locale]}</div>
              <h2 className="mt-4 font-display text-4xl md:text-6xl lg:text-7xl leading-[0.95] tracking-tight whitespace-pre-line">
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
