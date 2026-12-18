import { ABOUT_DEFAULTS, ABOUT_SCHEMA } from "@/lib/pages/about";
import { CAREERS_DEFAULTS, CAREERS_SCHEMA } from "@/lib/pages/careers";
import { CONTACT_DEFAULTS, CONTACT_SCHEMA } from "@/lib/pages/contact";
import { DISTRIBUTOR_DEFAULTS, DISTRIBUTOR_SCHEMA } from "@/lib/pages/distributor";
import { MEMBERSHIP_DEFAULTS, MEMBERSHIP_SCHEMA } from "@/lib/pages/membership";
import { STORES_DEFAULTS, STORES_SCHEMA } from "@/lib/pages/stores";
import { VISION_DEFAULTS, VISION_SCHEMA } from "@/lib/pages/vision";
import type { Doc, PageSchema } from "@/lib/pages/schema";

/** Menu pages editable in admin → Halaman, in menu order. */
export const PAGES = {
  about: { schema: ABOUT_SCHEMA, defaults: ABOUT_DEFAULTS },
  vision: { schema: VISION_SCHEMA, defaults: VISION_DEFAULTS },
  careers: { schema: CAREERS_SCHEMA, defaults: CAREERS_DEFAULTS },
  stores: { schema: STORES_SCHEMA, defaults: STORES_DEFAULTS },
  membership: { schema: MEMBERSHIP_SCHEMA, defaults: MEMBERSHIP_DEFAULTS },
  distributor: { schema: DISTRIBUTOR_SCHEMA, defaults: DISTRIBUTOR_DEFAULTS },
  contact: { schema: CONTACT_SCHEMA, defaults: CONTACT_DEFAULTS },
} satisfies Record<string, { schema: PageSchema; defaults: Doc }>;

export type PageSlug = keyof typeof PAGES;
export type PageContent<S extends PageSlug> = (typeof PAGES)[S]["defaults"];

export const PAGE_SLUGS = Object.keys(PAGES) as PageSlug[];
export const isPageSlug = (v: string): v is PageSlug => v in PAGES;

/** SiteContent row key. */
export const pageKey = (slug: PageSlug) => `page:${slug}`;
