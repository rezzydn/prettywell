import { cache } from "react";
import { prisma } from "@/lib/db";
import { HOME_DEFAULTS, resolveHomeContent, type HomeContent } from "@/lib/home-content";
import { STUDIO_DEFAULTS, resolveStudioLocation, type StudioLocation } from "@/lib/studio-location";
import { PAGES, PAGE_SLUGS, pageKey, type PageContent, type PageSlug } from "@/lib/pages";
import { resolvePage } from "@/lib/pages/schema";
import { PROFILE_DEFAULTS, PROFILE_KEY, resolveAdminProfile, type AdminProfile } from "@/lib/admin-profile";
import { POPUP_DEFAULTS, POPUP_KEY, resolvePromoPopup, type PromoPopup } from "@/lib/promo-popup";
import {
  CONTACT_DEFAULTS,
  CONTACT_KEY,
  resolveSiteContact,
  type SiteContact,
  PROMO_DEFAULTS,
  PROMO_KEY,
  SOCIAL_DEFAULTS,
  SOCIAL_KEY,
  resolvePromoBar,
  resolveSocialLinks,
  type PromoBarContent,
  type SocialLinks,
} from "@/lib/site-chrome";

export const HOME_KEY = "home";

/** Homepage content. Falls back to the defaults if the row is missing or the table isn't there yet. */
export const getHomeContent = cache(async (): Promise<HomeContent> => {
  try {
    const row = await prisma.siteContent.findUnique({ where: { key: HOME_KEY } });
    return resolveHomeContent(row?.value);
  } catch (err) {
    console.error("[content] home content unavailable, using defaults", err);
    return HOME_DEFAULTS;
  }
});

export const STUDIO_KEY = "studio";

/** The studio on /contact. Falls back to the defaults if the row is missing or unreadable. */
export const getStudioLocation = cache(async (): Promise<StudioLocation> => {
  try {
    const row = await prisma.siteContent.findUnique({ where: { key: STUDIO_KEY } });
    return row ? resolveStudioLocation(row.value) : STUDIO_DEFAULTS;
  } catch (err) {
    console.error("[content] studio location unavailable, using defaults", err);
    return STUDIO_DEFAULTS;
  }
});

/** A menu page's content (admin → Halaman), merged over the code defaults. */
const loadPage = cache(async (slug: PageSlug) => {
  const { schema, defaults } = PAGES[slug];
  try {
    const row = await prisma.siteContent.findUnique({ where: { key: pageKey(slug) } });
    return resolvePage(schema, defaults, row?.value);
  } catch (err) {
    console.error(`[content] page ${slug} unavailable, using defaults`, err);
    return defaults;
  }
});

export const getPageContent = <S extends PageSlug>(slug: S) => loadPage(slug) as Promise<PageContent<S>>;

/** Last edit per page, for the admin list. Null when never edited or unreadable. */
export async function getPagesMeta(): Promise<Partial<Record<PageSlug, Date>>> {
  try {
    const rows = await prisma.siteContent.findMany({
      where: { key: { in: PAGE_SLUGS.map(pageKey) } },
      select: { key: true, updatedAt: true },
    });
    return Object.fromEntries(rows.map((r) => [r.key.replace(/^page:/, ""), r.updatedAt]));
  } catch {
    return {};
  }
}

export async function getHomeContentMeta() {
  try {
    const row = await prisma.siteContent.findUnique({ where: { key: HOME_KEY }, select: { updatedAt: true } });
    return { updatedAt: row?.updatedAt ?? null, ready: true };
  } catch {
    return { updatedAt: null, ready: false };
  }
}

/** Pengaturan → Profil admin. Falls back to the defaults if the row is missing or unreadable. */
export const getAdminProfile = cache(async (): Promise<AdminProfile> => {
  try {
    const row = await prisma.siteContent.findUnique({ where: { key: PROFILE_KEY } });
    return resolveAdminProfile(row?.value);
  } catch (err) {
    console.error("[settings] admin profile unavailable, using defaults", err);
    return PROFILE_DEFAULTS;
  }
});

/** Promo bar above the shop header. Falls back to the defaults if the row is missing or unreadable. */
export const getPromoBar = cache(async (): Promise<PromoBarContent> => {
  try {
    const row = await prisma.siteContent.findUnique({ where: { key: PROMO_KEY } });
    return resolvePromoBar(row?.value);
  } catch (err) {
    console.error("[content] promo bar unavailable, using defaults", err);
    return PROMO_DEFAULTS;
  }
});

/** Footer social links. Falls back to the defaults if the row is missing or unreadable. */
export const getSocialLinks = cache(async (): Promise<SocialLinks> => {
  try {
    const row = await prisma.siteContent.findUnique({ where: { key: SOCIAL_KEY } });
    return resolveSocialLinks(row?.value);
  } catch (err) {
    console.error("[content] social links unavailable, using defaults", err);
    return SOCIAL_DEFAULTS;
  }
});

/** Shop WhatsApp and email (Pengaturan → Kontak toko). Falls back to the defaults if missing or unreadable. */
export const getSiteContact = cache(async (): Promise<SiteContact> => {
  try {
    const row = await prisma.siteContent.findUnique({ where: { key: CONTACT_KEY } });
    return resolveSiteContact(row?.value);
  } catch (err) {
    console.error("[content] site contact unavailable, using defaults", err);
    return CONTACT_DEFAULTS;
  }
});

/** Homepage promotion pop-up. Falls back to the defaults if the row is missing or unreadable. */
export const getPromoPopup = cache(async (): Promise<PromoPopup> => {
  try {
    const row = await prisma.siteContent.findUnique({ where: { key: POPUP_KEY } });
    return row ? resolvePromoPopup(row.value) : POPUP_DEFAULTS;
  } catch (err) {
    console.error("[content] promo popup unavailable, using defaults", err);
    return POPUP_DEFAULTS;
  }
});
