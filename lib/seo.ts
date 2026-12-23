import { configuredOrigin } from "@/lib/site-url";

export const SITE_NAME = "Prettywell";
/** Shown when a page has no description of its own. */
export const SITE_DESCRIPTION =
  "Skincare lokal Indonesia untuk pelajar. Formulasi efektif, harga ramah uang jajan, diracik di Kediri.";
/** 1200×630 brand card, made by app/share-image. */
export const SHARE_IMAGE = { url: "/share-image", width: 1200, height: 630, alt: "Prettywell · Skincare lokal Indonesia" };

/** The live site's origin for absolute links (sitemap, structured data). */
export const siteOrigin = () => configuredOrigin() ?? "https://prettywell.shop";

/** Turns "/images/x.webp" into a full URL; full URLs pass through. */
export const absoluteUrl = (u: string) => (/^https?:\/\//i.test(u) ? u : `${siteOrigin()}${u.startsWith("/") ? "" : "/"}${u}`);

/** Keep private, per-visitor pages out of search results. */
export const NO_INDEX = { index: false, follow: false } as const;
