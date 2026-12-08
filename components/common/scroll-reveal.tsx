"use client";

import {
  Children,
  cloneElement,
  isValidElement,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  type CSSProperties,
  type ReactElement,
  type ReactNode,
} from "react";
import { loadGsap, prefersReducedMotion } from "@/lib/gsap";

/* ------------------------------------------------------------------ */
/* Reveal — drop-in replacement for the framer-motion version.        */
/* Same simple API: { delay, className, style, children }.            */
/* Adds optional `from`, `y`, `duration`, `distance`, `start`.        */
/* ------------------------------------------------------------------ */

type Direction = "up" | "down" | "left" | "right" | "none";

type RevealProps = {
  delay?: number;
  duration?: number;
  distance?: number;
  from?: Direction;
  start?: string;
  once?: boolean;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
};

const useIsoLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

function getOffset(from: Direction, distance: number) {
  switch (from) {
    case "up":
      return { x: 0, y: distance };
    case "down":
      return { x: 0, y: -distance };
    case "left":
      return { x: distance, y: 0 };
    case "right":
      return { x: -distance, y: 0 };
    case "none":
    default:
      return { x: 0, y: 0 };
  }
}

export function Reveal({
  delay = 0,
  duration = 0.95,
  distance = 28,
  from = "up",
  start = "top 88%",
  once = true,
  className,
  style,
  children,
}: RevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const offset = useMemo(() => getOffset(from, distance), [from, distance]);

  // Pre-paint hide so there is no flash before GSAP loads.
  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (prefersReducedMotion()) return;
    el.style.opacity = "0";
    el.style.transform = `translate3d(${offset.x}px, ${offset.y}px, 0)`;
    el.style.willChange = "transform, opacity";
  }, [offset.x, offset.y]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (prefersReducedMotion()) {
      el.style.opacity = "";
      el.style.transform = "";
      el.style.willChange = "";
      return;
    }

    let active = true;
    let ctx: { revert: () => void } | null = null;

    (async () => {
      const { gsap } = await loadGsap();
      if (!active || !el) return;

      ctx = gsap.context(() => {
        gsap.to(el, {
          opacity: 1,
          x: 0,
          y: 0,
          duration,
          delay,
          ease: "expo.out",
          scrollTrigger: {
            trigger: el,
            start,
            once,
          },
          onComplete: () => {
            // Drop will-change once we are done painting.
            el.style.willChange = "";
          },
        });
      }, el);
    })();

    return () => {
      active = false;
      ctx?.revert();
    };
  }, [delay, duration, start, once]);

  return (
    <div ref={ref} className={className} style={style}>
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* RevealStagger — animates direct children of a list/grid in.        */
/* Wrap a UL/OL/DIV-with-cards. `selector` overrides "> *".           */
/* ------------------------------------------------------------------ */

type RevealStaggerProps = {
  selector?: string;
  delay?: number;
  duration?: number;
  stagger?: number;
  distance?: number;
  from?: Direction;
  start?: string;
  once?: boolean;
  as?: "div" | "ul" | "ol" | "dl" | "section";
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
};

export function RevealStagger({
  selector = ":scope > *",
  delay = 0,
  duration = 0.95,
  stagger = 0.07,
  distance = 28,
  from = "up",
  start = "top 86%",
  once = true,
  as: As = "div",
  className,
  style,
  children,
}: RevealStaggerProps) {
  const ref = useRef<HTMLElement | null>(null);
  const offset = useMemo(() => getOffset(from, distance), [from, distance]);

  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (prefersReducedMotion()) return;
    const items = el.querySelectorAll<HTMLElement>(selector);
    items.forEach((node) => {
      node.style.opacity = "0";
      node.style.transform = `translate3d(${offset.x}px, ${offset.y}px, 0)`;
      node.style.willChange = "transform, opacity";
    });
  }, [offset.x, offset.y, selector]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const items = el.querySelectorAll<HTMLElement>(selector);
    if (items.length === 0) return;

    if (prefersReducedMotion()) {
      items.forEach((node) => {
        node.style.opacity = "";
        node.style.transform = "";
        node.style.willChange = "";
      });
      return;
    }

    let active = true;
    let ctx: { revert: () => void } | null = null;

    (async () => {
      const { gsap } = await loadGsap();
      if (!active) return;

      ctx = gsap.context(() => {
        gsap.to(Array.from(items), {
          opacity: 1,
          x: 0,
          y: 0,
          duration,
          delay,
          stagger,
          ease: "expo.out",
          scrollTrigger: {
            trigger: el,
            start,
            once,
          },
          onComplete: () => {
            items.forEach((node) => (node.style.willChange = ""));
          },
        });
      }, el);
    })();

    return () => {
      active = false;
      ctx?.revert();
    };
  }, [delay, duration, stagger, start, once, selector]);

  // We avoid forwarding to keyof JSX.IntrinsicElements with refs typing pain.
  const Component = As as unknown as React.ElementType;
  return (
    <Component ref={ref as React.Ref<HTMLElement>} className={className} style={style}>
      {children}
    </Component>
  );
}

/* ------------------------------------------------------------------ */
/* RevealLines — for headings split into multiple lines/spans.        */
/* Each child element animates in from below with a small stagger.    */
/* ------------------------------------------------------------------ */

type RevealLinesProps = {
  delay?: number;
  duration?: number;
  stagger?: number;
  distance?: number;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
};

export function RevealLines({
  delay = 0,
  duration = 1.1,
  stagger = 0.08,
  distance = 36,
  className,
  style,
  children,
}: RevealLinesProps) {
  // Wrap each top-level child into a clipping container so the line slides
  // up from underneath rather than fading in place.
  const wrapped = Children.map(children, (child, i) => {
    if (!isValidElement(child)) return child;
    const el = child as ReactElement<{ className?: string }>;
    return (
      <span
        key={i}
        className="reveal-line-wrap inline-block overflow-hidden align-bottom"
      >
        {cloneElement(el, {
          className: `${el.props.className ?? ""} reveal-line-inner inline-block`,
        })}
      </span>
    );
  });

  const ref = useRef<HTMLDivElement | null>(null);

  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (prefersReducedMotion()) return;
    el.querySelectorAll<HTMLElement>(".reveal-line-inner").forEach((node) => {
      node.style.transform = `translate3d(0, ${distance}px, 0)`;
      node.style.willChange = "transform";
    });
  }, [distance]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const lines = el.querySelectorAll<HTMLElement>(".reveal-line-inner");
    if (lines.length === 0) return;

    if (prefersReducedMotion()) {
      lines.forEach((node) => {
        node.style.transform = "";
        node.style.willChange = "";
      });
      return;
    }

    let active = true;
    let ctx: { revert: () => void } | null = null;

    (async () => {
      const { gsap } = await loadGsap();
      if (!active) return;
      ctx = gsap.context(() => {
        gsap.to(Array.from(lines), {
          y: 0,
          duration,
          delay,
          stagger,
          ease: "expo.out",
          onComplete: () => {
            lines.forEach((node) => (node.style.willChange = ""));
          },
        });
      }, el);
    })();

    return () => {
      active = false;
      ctx?.revert();
    };
  }, [delay, duration, stagger]);

  return (
    <div ref={ref} className={className} style={style}>
      {wrapped}
    </div>
  );
}
