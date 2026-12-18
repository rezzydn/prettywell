"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { loadGsap, prefersReducedMotion } from "@/lib/gsap";

const useIsoLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

/**
 * Inner-page header, same shape as the homepage section heads: the headline on the left,
 * the supporting copy (and optional `aside`, e.g. real figures or quick links) bottom-right.
 * The second title line is the plum italic accent.
 */
export function PageHeader({
  eyebrow,
  title,
  subtitle,
  aside,
}: {
  eyebrow?: string;
  title: string | string[];
  subtitle?: string;
  aside?: React.ReactNode;
}) {
  const titleArr = Array.isArray(title) ? title : [title];

  const sectionRef = useRef<HTMLElement | null>(null);
  const eyebrowRef = useRef<HTMLDivElement | null>(null);
  const linesRef = useRef<HTMLSpanElement[]>([]);
  const subtitleRef = useRef<HTMLDivElement | null>(null);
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
          tl.to(eyebrowRef.current, { opacity: 1, y: 0, duration: 0.8 }, 0);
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
          tl.to(subtitleRef.current, { opacity: 1, y: 0, duration: 0.9 }, 0.35);
        }

        if (ruleRef.current) {
          tl.to(
            ruleRef.current,
            { scaleX: 1, duration: 1.2, ease: "expo.inOut" },
            0.4,
          );
        }

        // Subtle scroll-driven drift on the title lines only. The eyebrow and subtitle fade in
        // via the entrance timeline; a scrubbed tween on them would capture opacity 0 as its
        // start value and keep them invisible until the user scrolls.
        gsap.to(
          linesRef.current.filter(Boolean),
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
      <div className="container-bleed pt-10 lg:pt-16 pb-10 lg:pb-14 grid grid-cols-12 gap-x-4 lg:gap-x-8 gap-y-6">
        <div className="col-span-12 lg:col-span-7">
          {eyebrow && (
            <div ref={eyebrowRef} className="eyebrow text-brand mb-4">
              {eyebrow}
            </div>
          )}
          <h1 className="font-display tracking-tight text-[2.75rem] sm:text-6xl lg:text-7xl leading-[0.98] balance">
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
        </div>
        {(subtitle || aside) && (
          <div
            ref={subtitleRef}
            className="col-span-12 lg:col-span-5 lg:col-start-8 lg:self-end space-y-6"
          >
            {subtitle && (
              <p className="max-w-prose text-base md:text-lg text-ink-muted leading-relaxed pretty">
                {subtitle}
              </p>
            )}
            {aside}
          </div>
        )}
      </div>
      <div ref={ruleRef} className="hairline" />
    </section>
  );
}
