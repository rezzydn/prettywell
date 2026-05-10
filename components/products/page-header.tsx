"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { loadGsap, prefersReducedMotion } from "@/lib/gsap";

const useIsoLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

export function PageHeader({
  eyebrow,
  title,
  subtitle,
}: {
  eyebrow?: string;
  title: string | string[];
  subtitle?: string;
}) {
  const titleArr = Array.isArray(title) ? title : [title];

  const sectionRef = useRef<HTMLElement | null>(null);
  const eyebrowRef = useRef<HTMLDivElement | null>(null);
  const linesRef = useRef<HTMLSpanElement[]>([]);
  const subtitleRef = useRef<HTMLParagraphElement | null>(null);
  const ruleRef = useRef<HTMLDivElement | null>(null);

  useIsoLayoutEffect(() => {
    if (prefersReducedMotion()) return;
    const lines = linesRef.current;
    if (eyebrowRef.current) {
      eyebrowRef.current.style.opacity = "0";
      eyebrowRef.current.style.transform = "translate3d(0,12px,0)";
    }
    lines.forEach((node) => {
      if (!node) return;
      node.style.transform = "translate3d(0,110%,0)";
      node.style.willChange = "transform";
    });
    if (subtitleRef.current) {
      subtitleRef.current.style.opacity = "0";
      subtitleRef.current.style.transform = "translate3d(0,18px,0)";
    }
    if (ruleRef.current) {
      ruleRef.current.style.transform = "scaleX(0)";
      ruleRef.current.style.transformOrigin = "0 50%";
    }
  }, []);

  useEffect(() => {
    if (prefersReducedMotion()) return;

    let active = true;
    let ctx: { revert: () => void } | null = null;

    (async () => {
      const { gsap } = await loadGsap();
      if (!active || !sectionRef.current) return;

      ctx = gsap.context(() => {
        const tl = gsap.timeline({
          defaults: { ease: "expo.out" },
        });

        if (eyebrowRef.current) {
          tl.to(
            eyebrowRef.current,
            { opacity: 1, y: 0, duration: 0.8 },
            0,
          );
        }

        const lines = linesRef.current.filter(Boolean);
        if (lines.length) {
          tl.to(
            lines,
            {
              y: 0,
              duration: 1.15,
              stagger: 0.09,
            },
            0.1,
          );
        }

        if (subtitleRef.current) {
          tl.to(
            subtitleRef.current,
            { opacity: 1, y: 0, duration: 0.9 },
            0.35,
          );
        }

        if (ruleRef.current) {
          tl.to(
            ruleRef.current,
            { scaleX: 1, duration: 1.2, ease: "expo.inOut" },
            0.4,
          );
        }

        // Subtle scroll-driven fade-out as user scrolls past the header.
        gsap.to(
          [
            eyebrowRef.current,
            ...linesRef.current,
            subtitleRef.current,
          ].filter(Boolean),
          {
            yPercent: -12,
            opacity: 0.35,
            ease: "none",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top top",
              end: "bottom top",
              scrub: 1,
            },
          },
        );
      }, sectionRef);
    })();

    return () => {
      active = false;
      ctx?.revert();
    };
  }, []);

  return (
    <section ref={sectionRef} className="bg-paper">
      <div className="container-bleed pt-12 lg:pt-20 pb-10 lg:pb-14">
        {eyebrow && (
          <div ref={eyebrowRef} className="eyebrow text-brand mb-4">
            {eyebrow}
          </div>
        )}
        <h1 className="font-display tracking-tight text-5xl md:text-7xl lg:text-8xl leading-[0.95] balance">
          {titleArr.map((line, i) => (
            <span
              key={i}
              className={`block overflow-hidden ${
                i === 1 ? "italic font-light text-brand" : ""
              }`}
            >
              <span
                ref={(node) => {
                  if (node) linesRef.current[i] = node;
                }}
                className="block"
              >
                {line}
              </span>
            </span>
          ))}
        </h1>
        {subtitle && (
          <p
            ref={subtitleRef}
            className="mt-6 max-w-prose text-base md:text-lg text-ink-muted leading-relaxed pretty"
          >
            {subtitle}
          </p>
        )}
      </div>
      <div ref={ruleRef} className="hairline" />
    </section>
  );
}
