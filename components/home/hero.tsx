"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { ArrowDown, ArrowUpRight, Star } from "lucide-react";
import type { Concern } from "@/lib/data";
import { concernIcon } from "@/lib/concern-icons";
import { FINDER_ID, pickConcern } from "@/components/home/concern-finder";
import { useLocale } from "@/lib/locale-provider";
import { getGsap } from "@/lib/gsap";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { assetUrl } from "@/lib/assets";
import { useHomeContent } from "@/components/home/home-content-provider";

export function Hero({
  rating,
  reviewCount,
  concerns,
  finderOnPage,
}: {
  rating: number;
  reviewCount: number;
  concerns: Concern[];
  /** When the finder section is hidden in admin, chips go to the filtered catalog instead. */
  finderOnPage: boolean;
}) {
  const { t, locale } = useLocale();
  const { content, l } = useHomeContent();
  const hero = content.hero;
  const sectionRef = useRef<HTMLElement | null>(null);
  const bottleRef = useRef<HTMLDivElement | null>(null);
  const haloRef = useRef<HTMLDivElement | null>(null);
  const lineTopRef = useRef<HTMLSpanElement | null>(null);
  const lineBottomRef = useRef<HTMLSpanElement | null>(null);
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
          .to(bottleRef.current, { yPercent: -16, scale: 1.1, ease: "none" }, 0)
          .to(haloRef.current, { yPercent: -36, scale: 1.35, opacity: 0.45, ease: "none" }, 0)
          .to(lineTopRef.current, { yPercent: -18, opacity: 0.3, ease: "none" }, 0)
          .to(lineBottomRef.current, { yPercent: -25, opacity: 0.3, ease: "none" }, 0)
          .to(eyebrowRef.current, { yPercent: -8, opacity: 0.4, ease: "none" }, 0)
          .to(tailRef.current, { yPercent: -6, ease: "none" }, 0);
        }, sectionRef);
      }
    } catch {
      /* gsap unavailable (e.g. bad env); leave hero static */
    }

    return () => {
      ctx?.revert();
    };
  }, []);

  const ratingText = rating.toLocaleString(locale === "id" ? "id-ID" : "en-US", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });

  return (
    <section
      ref={sectionRef}
      className="relative isolate z-[2] overflow-x-clip bg-paper"
    >
      {/* Grain fades out toward the bottom so the hero melts into the next section */}
      <div
        aria-hidden
        className="paper-grain pointer-events-none absolute inset-0 -z-10 [mask-image:linear-gradient(to_bottom,black_55%,transparent)]"
      />
      <div className="container-bleed relative pt-10 sm:pt-14 lg:pt-16">
        {/* Top row: headline left, concern entry point right (stacks on phone) */}
        <div className="relative z-[3] grid grid-cols-1 gap-x-12 gap-y-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:items-end xl:gap-x-20">
          <div>
            <div ref={eyebrowRef} className="eyebrow flex items-center gap-2 text-ink-muted">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-brand" />
              {l(hero.eyebrow)}
            </div>

            <h1 className="mt-5 sm:mt-6">
              <span
                ref={lineTopRef}
                className="display block text-[13vw] sm:text-[9vw] lg:text-[6.4vw] xl:text-[100px] leading-[0.95] tracking-tight text-ink"
              >
                {l(hero.titleTop)}
              </span>
              <span
                ref={lineBottomRef}
                className="display block text-[13vw] sm:text-[9vw] lg:text-[6.4vw] xl:text-[100px] leading-[0.95] tracking-tight italic font-light text-brand"
              >
                {l(hero.titleBottom)}
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-base sm:text-lg text-ink-muted leading-relaxed pretty">
              {l(hero.subtitle)}
            </p>
          </div>

          <div ref={tailRef} className="lg:pb-2">
            {concerns.length > 0 && (
              <div className="rounded-2xl border border-line bg-paper/80 p-4 sm:p-5">
                <p className="flex items-center justify-between gap-3 text-sm font-medium text-ink">
                  {locale === "id" ? "Kulitmu lagi kenapa? Mulai dari sini." : "What's your skin doing? Start here."}
                  <ArrowDown className="h-4 w-4 shrink-0 text-brand" aria-hidden />
                </p>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {concerns.map((c) => {
                    const Icon = concernIcon(c.icon);
                    return (
                      <li key={c.slug}>
                        <Link
                          scroll={false}
                          href={finderOnPage ? `#${FINDER_ID}` : `/products?concern=${c.slug}`}
                          onClick={
                            finderOnPage
                              ? () => {
                                  pickConcern(c.slug);
                                  document.getElementById(FINDER_ID)?.scrollIntoView({
                                    behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
                                      ? "auto"
                                      : "smooth",
                                  });
                                }
                              : undefined
                          }
                          className="group inline-flex h-11 items-center gap-2 rounded-full border border-line bg-paper px-4 text-sm text-ink transition-colors duration-300 ease-out-quart hover:border-brand hover:bg-brand hover:text-paper focus-visible:border-brand"
                        >
                          <Icon className="h-4 w-4 text-brand transition-colors group-hover:text-paper" aria-hidden />
                          {c.name[locale]}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}

            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-4">
              <Button asChild variant="outline" size="md" shape="pill">
                <Link href={hero.primaryHref}>
                  {l(hero.primaryLabel)}
                  <ArrowUpRight className="h-4 w-4" aria-hidden />
                </Link>
              </Button>
              <Link
                href={hero.secondaryHref}
                className="tap text-sm text-ink link-underline hover:text-brand"
              >
                {l(hero.secondaryLabel)}
              </Link>
            </div>

            {reviewCount > 0 && (
              <p className="mt-5 flex items-center gap-2 text-sm">
                <span className="flex items-center gap-0.5" aria-hidden>
                  {[0, 1, 2, 3, 4].map((i) => (
                    <Star
                      key={i}
                      className={cn(
                        "h-3.5 w-3.5 text-brand",
                        i < Math.round(rating) ? "fill-current" : "fill-transparent",
                      )}
                    />
                  ))}
                </span>
                <span className="font-medium tabular-nums text-ink">
                  <span className="sr-only">Rating </span>
                  {ratingText}
                </span>
                <span className="text-ink-muted tabular-nums">
                  {t.home.reviews(reviewCount.toLocaleString(locale === "id" ? "id-ID" : "en-US"))}
                </span>
              </p>
            )}
          </div>
        </div>

        {/* Showcase below the copy: peeks into the first screen, rises and grows on scroll (parallax) */}
        <div className="relative z-[2] -mx-5 mt-6 max-w-[1240px] sm:mx-auto sm:mt-4 lg:-mt-2">
          <div
            ref={haloRef}
            aria-hidden
            className="pointer-events-none absolute left-1/2 top-[55%] -z-10 aspect-[16/10] w-[96%] -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{
              background:
                "radial-gradient(closest-side, oklch(86% 0.13 140 / 0.5), oklch(86% 0.13 140 / 0.16) 55%, oklch(86% 0.13 140 / 0) 80%)",
              willChange: "transform, opacity",
            }}
          />
          <div ref={bottleRef} aria-hidden className="pointer-events-none">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={assetUrl(hero.image)}
              alt=""
              fetchPriority="high"
              className="block h-auto w-full select-none drop-shadow-[0_44px_70px_rgba(20,12,30,0.22)]"
              draggable={false}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
