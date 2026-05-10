"use client";

/**
 * Single shared GSAP entry for the app.
 *
 * Dynamic `import("gsap")` was causing intermittent webpack runtime errors
 * (`e[o] is not a function`) when Next resolved async chunk IDs from the RSC
 * payload. Static imports keep GSAP on the main client graph.
 */

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

let registered = false;
let defaultsApplied = false;

function ensureClientSetup() {
  if (typeof window === "undefined") return;
  if (!registered) {
    gsap.registerPlugin(ScrollTrigger);
    registered = true;
  }
  if (!defaultsApplied) {
    gsap.defaults({ ease: "expo.out" });
    defaultsApplied = true;
  }
}

export function getGsap() {
  ensureClientSetup();
  return { gsap, ScrollTrigger };
}

/** Kept async for existing call sites (`await loadGsap()`). */
export function loadGsap() {
  return Promise.resolve(getGsap());
}

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export async function refreshScrollTriggers() {
  ensureClientSetup();
  requestAnimationFrame(() => ScrollTrigger.refresh());
}
