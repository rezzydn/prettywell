/**
 * NEXT_PUBLIC_SITE_URL as an origin ("https://prettywell.shop"), forgiving how it was typed:
 * spaces, a missing https://, a trailing slash or a path are all tolerated.
 * Returns null when it is blank or not a usable address, so callers can fall back.
 */
export function configuredOrigin(): string | null {
  const raw = (process.env.NEXT_PUBLIC_SITE_URL ?? "").trim();
  if (!raw) return null;
  try {
    const u = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(raw) ? raw : `https://${raw}`);
    if (u.protocol !== "https:" && u.protocol !== "http:") return null;
    return u.origin;
  } catch {
    return null;
  }
}
