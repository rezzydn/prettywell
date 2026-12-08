"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { ArrowUpRight, Star } from "lucide-react";
import { useLocale } from "@/lib/locale-provider";
import { getGsap } from "@/lib/gsap";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { assetUrl } from "@/lib/assets";
import { useHomeContent } from "@/components/home/home-content-provider";

export function Hero({ rating, reviewCount }: { rating: number; reviewCount: number }) {
  const { t, locale } = useLocale();
  const { content, l } = useHomeContent();
  const hero = content.hero;
  const sectionRef = useRef<HTMLElement | null>(null);
  const bottleRef = useRef<HTMLDivElement | null>(null);
  const haloRef = useRef<HTMLDivElement | null>(null);
  const lineTopRef = useRef<HTMLHeadingElement | null>(null);
  const lineBottomRef = useRef<HTMLHeadingElement | null>(null);
  const eyebrowRef = useRef<HTMLDivElement | null>(null);
  const tailRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let ctx: { revert: () => void } | null = null;

    try {
      const { gsap } = getGsap();

      if (sectionRef.current && bottleRef.current) {
        ctx = gsap.context(() => {
        gsap.set(bottleRef.current, {
          y: 120,
          scale: 0.9,
          opacity: 0,
          transformOrigin: "50% 70%",
          willChange: "transform, opacity",
        });
        gsap.set(haloRef.current, { scale: 0.65, opacity: 0 });
        gsap.set([lineTopRef.current, lineBottomRef.current], { y: 28, opacity: 0 });
        gsap.set([eyebrowRef.current, tailRef.current], { y: 16, opacity: 0 });

        // Entrance choreography
        gsap
          .timeline({ defaults: { ease: "expo.out" } })
          .to(eyebrowRef.current, { y: 0, opacity: 1, duration: 0.9 }, 0)
          .to(haloRef.current, { scale: 1, opacity: 1, duration: 1.6 }, 0.05)
          .to(lineTopRef.current, { y: 0, opacity: 1, duration: 1.1 }, 0.15)
          .to(lineBottomRef.current, { y: 0, opacity: 1, duration: 1.1 }, 0.3)
          .to(tailRef.current, { y: 0, opacity: 1, duration: 1 }, 0.5)
          .to(
            bottleRef.current,
            { y: 0, scale: 1, opacity: 1, duration: 1.7 },
            0.55,
          );

        // Scroll-driven parallax
        gsap
          .timeline({
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top top",
              end: "bottom top",
              scrub: 1.1,
            },
          })
          .to(bottleRef.current, { yPercent: -45, scale: 1.45, ease: "none" }, 0)
          .to(haloRef.current, { yPercent: -30, scale: 1.3, opacity: 0.4, ease: "none" }, 0)
          .to(lineTopRef.current, { yPercent: -18, opacity: 0.3, ease: "none" }, 0)
          .to(lineBottomRef.current, { yPercent: -25, opacity: 0.3, ease: "none" }, 0)
          .to(eyebrowRef.current, { yPercent: -8, opacity: 0.4, ease: "none" }, 0)
          .to(tailRef.current, { yPercent: -14, opacity: 0.4, ease: "none" }, 0);
        }, sectionRef);
      }
    } catch {
      /* gsap unavailable (e.g. bad env); leave hero static */
    }

    return () => {
      ctx?.revert();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative isolate z-[2] bg-paper paper-grain min-h-[100svh] flex flex-col items-center"
    >
      {/* Halo, contained inside section so it doesn't leak above */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-[1]">
        <div
          ref={haloRef}
          aria-hidden
          className="absolute left-1/2 -translate-x-1/2 bottom-[-26%] h-[100vw] w-[100vw] max-h-[920px] max-w-[920px] rounded-full"
          style={{
            background:
              "radial-gradient(closest-side, oklch(86% 0.13 140 / 0.55), oklch(86% 0.13 140 / 0.18) 55%, oklch(86% 0.13 140 / 0) 78%)",
            willChange: "transform, opacity",
          }}
        />
      </div>

      {/* Text content */}
      <div className="container-bleed pt-12 sm:pt-16 lg:pt-24 pb-2 relative z-[3] w-full">
        <div className="flex flex-col items-center text-center max-w-[1100px] mx-auto">
          <div
            ref={eyebrowRef}
            className="eyebrow flex items-center gap-2 text-ink-muted"
          >
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-brand" />
            {l(hero.eyebrow)}
          </div>

          <h1
            ref={lineTopRef}
            className="display mt-5 sm:mt-7 text-[13vw] sm:text-[10.5vw] lg:text-[8.2vw] xl:text-[120px] leading-[0.92] tracking-tight text-ink"
          >
            {l(hero.titleTop)}
          </h1>

          <h1
            ref={lineBottomRef}
            className="display text-[13vw] sm:text-[10.5vw] lg:text-[8.2vw] xl:text-[120px] leading-[0.92] tracking-tight italic font-light text-brand"
          >
            {l(hero.titleBottom)}
          </h1>

          <div
            ref={tailRef}
            className="mt-7 lg:mt-9 flex flex-col items-center gap-6 max-w-2xl"
          >
            <p className="text-base sm:text-lg text-ink-muted leading-relaxed pretty">
              {l(hero.subtitle)}
            </p>

            <div className="flex flex-col sm:flex-row items-center gap-4">
              <Button asChild size="lg" shape="pill">
                <Link href={hero.primaryHref}>
                  {l(hero.primaryLabel)}
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="ghost" size="lg" shape="pill">
                <Link href={hero.secondaryHref}>{l(hero.secondaryLabel)}</Link>
              </Button>
            </div>

            {reviewCount > 0 && (
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-0.5" aria-hidden>
                  {[0, 1, 2, 3, 4].map((i) => (
                    <Star
                      key={i}
                      className={cn(
                        "h-3.5 w-3.5 text-brand",
                        i < Math.round(rating) ? "fill-current" : "fill-transparent",
                      )}
                    />
                  ))}
                </div>
                <span className="text-sm text-ink tabular-nums font-medium">
                  <span className="sr-only">Rating </span>
                  {rating.toLocaleString(locale === "id" ? "id-ID" : "en-US", {
                    minimumFractionDigits: 1,
                    maximumFractionDigits: 1,
                  })}
                </span>
                <span className="h-3 w-px bg-line" aria-hidden />
                <span className="text-sm text-ink-muted tabular-nums">
                  {t.home.reviews(reviewCount.toLocaleString(locale === "id" ? "id-ID" : "en-US"))}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottle, anchored at bottom, spills into next section via negative margin */}
      <div
        ref={bottleRef}
        aria-hidden
        className="relative z-[5] mt-4 sm:mt-6 lg:mt-8 mb-[-22vh] sm:mb-[-26vh] lg:mb-[-30vh] w-[88%] sm:w-[68%] lg:w-[54%] xl:w-[48%] max-w-[760px] aspect-square pointer-events-none"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={assetUrl(hero.image)}
          alt=""
          className="w-full h-full object-contain select-none drop-shadow-[0_44px_70px_rgba(20,12,30,0.22)]"
          draggable={false}
        />
      </div>
    </section>
  );
}
