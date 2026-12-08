import { cache } from "react";
import { prisma } from "@/lib/db";
import { HOME_DEFAULTS, resolveHomeContent, type HomeContent } from "@/lib/home-content";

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

export async function getHomeContentMeta() {
  try {
    const row = await prisma.siteContent.findUnique({ where: { key: HOME_KEY }, select: { updatedAt: true } });
    return { updatedAt: row?.updatedAt ?? null, ready: true };
  } catch {
    return { updatedAt: null, ready: false };
  }
}
