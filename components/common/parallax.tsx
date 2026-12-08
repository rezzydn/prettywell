"use client";

import {
  useEffect,
  useRef,
  type CSSProperties,
  type ReactNode,
} from "react";
import { loadGsap, prefersReducedMotion } from "@/lib/gsap";

/**
 * Parallax
 * --------
 * Wraps content with a scroll-driven `yPercent` (and optional `scale`)
 * animation. Use sparingly on imagery that benefits from depth.
 *
 * `speed`: 0..1+ — total travel as a percentage of the element's height.
 *           0.2 is a calm default; 0.4 is dramatic.
 * Negative speed reverses direction (image moves with the page).
 */
type ParallaxProps = {
  speed?: number;
  scaleFrom?: number;
  scaleTo?: number;
  start?: string;
  end?: string;
  scrub?: number | boolean;
  className?: string;
  style?: CSSProperties;
  /** Set false if the element is positioned and you don't want a wrapper. */
  asWrapper?: boolean;
  children: ReactNode;
};

export function Parallax({
  speed = 0.2,
  scaleFrom,
  scaleTo,
  start = "top bottom",
  end = "bottom top",
  scrub = 1,
  className,
  style,
  asWrapper = true,
  children,
}: ParallaxProps) {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (prefersReducedMotion()) return;

    let active = true;
    let ctx: { revert: () => void } | null = null;

    (async () => {
      const { gsap } = await loadGsap();
      if (!active || !el) return;

      const travel = speed * 100;
      const fromVars: Record<string, number> = { yPercent: -travel / 2 };
      const toVars: Record<string, number> = { yPercent: travel / 2 };

      if (typeof scaleFrom === "number") fromVars.scale = scaleFrom;
      if (typeof scaleTo === "number") toVars.scale = scaleTo;

      ctx = gsap.context(() => {
        gsap.fromTo(el, fromVars, {
          ...toVars,
          ease: "none",
          scrollTrigger: {
            trigger: el,
            start,
            end,
            scrub,
          },
        });
      }, el);
    })();

    return () => {
      active = false;
      ctx?.revert();
    };
  }, [speed, scaleFrom, scaleTo, start, end, scrub]);

  if (!asWrapper) {
    // Allow consumer to attach our ref via `data-parallax` themselves.
    // Here we still need a wrapper for the ref; this branch is reserved
    // for future use.
  }

  return (
    <div
      ref={ref}
      className={className}
      style={{ willChange: "transform", ...style }}
    >
      {children}
    </div>
  );
}

/**
 * ParallaxImage
 * -------------
 * Convenience for the very common pattern of "image inside a fixed
 * aspect frame that should drift". Renders an `<img>` slightly taller
 * than its container and translates it on scroll.
 */
type ParallaxImageProps = {
  src: string;
  alt?: string;
  className?: string;
  imgClassName?: string;
  speed?: number; // 0..1, total travel as % of overflow
  /** "contain" shows the whole image (no crop) and turns the drift off, since there is no overflow to move through. */
  fit?: "cover" | "contain";
  start?: string;
  end?: string;
};

export function ParallaxImage({
  src,
  alt = "",
  className,
  imgClassName,
  speed = 0.25,
  start = "top bottom",
  end = "bottom top",
  fit = "cover",
}: ParallaxImageProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const img = imgRef.current;
    if (!wrap || !img) return;
    if (fit === "contain" || prefersReducedMotion()) return;

    let active = true;
    let ctx: { revert: () => void } | null = null;

    (async () => {
      const { gsap } = await loadGsap();
      if (!active || !wrap || !img) return;

      const travel = speed * 100;
      ctx = gsap.context(() => {
        gsap.fromTo(
          img,
          { yPercent: -travel / 2 },
          {
            yPercent: travel / 2,
            ease: "none",
            scrollTrigger: {
              trigger: wrap,
              start,
              end,
              scrub: 1,
            },
          },
        );
      }, wrap);
    })();

    return () => {
      active = false;
      ctx?.revert();
    };
  }, [speed, start, end, fit]);

  return (
    <div ref={wrapRef} className={className} style={{ overflow: "hidden" }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        ref={imgRef}
        src={src}
        alt={alt}
        className={imgClassName}
        style={
          fit === "contain"
            ? { width: "100%", height: "100%", objectFit: "contain" }
            : {
                width: "100%",
                height: "115%",
                objectFit: "cover",
                willChange: "transform",
                transform: "translate3d(0, -7.5%, 0)",
              }
        }
        draggable={false}
      />
    </div>
  );
}
