/**
 * The studio shown on /contact: name, address, and its Google Maps place. Edited in
 * /admin/settings and stored as the `studio` row of site_content. Shared by server and
 * client (no database access here).
 */
export type StudioLocation = {
  name: string;
  address: string;
  /** The link admins paste from Google Maps (share link or full URL). Opened by "Buka di Google Maps". */
  mapsUrl: string;
  /** Pin for the embedded map, read from mapsUrl when it is saved. null = embed by address. */
  lat: number | null;
  lng: number | null;
};

export const STUDIO_DEFAULTS: StudioLocation = {
  name: "PRETTYWELL INDONESIA",
  address: "Jl. Sisingamangaraja, Dandangan, Kota Kediri, Jawa Timur 64123",
  mapsUrl: "https://maps.app.goo.gl/HLY3vP2NF8grFU2T7",
  lat: -7.8181627,
  lng: 112.0176607,
};

const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const coord = (v: unknown, limit: number) =>
  typeof v === "number" && Number.isFinite(v) && Math.abs(v) <= limit ? v : null;

/** Stored JSON to a full location; anything missing or malformed falls back to the defaults. */
export function resolveStudioLocation(raw: unknown): StudioLocation {
  const r = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const mapsUrl = isGoogleMapsUrl(str(r.mapsUrl, 500)) ? str(r.mapsUrl, 500) : "";
  const lat = coord(r.lat, 90);
  const lng = coord(r.lng, 180);
  return {
    name: str(r.name, 120) || STUDIO_DEFAULTS.name,
    address: str(r.address, 300) || STUDIO_DEFAULTS.address,
    mapsUrl: mapsUrl || STUDIO_DEFAULTS.mapsUrl,
    // Coordinates only make sense as a pair, and only alongside a saved link.
    lat: mapsUrl && lat !== null && lng !== null ? lat : mapsUrl ? null : STUDIO_DEFAULTS.lat,
    lng: mapsUrl && lat !== null && lng !== null ? lng : mapsUrl ? null : STUDIO_DEFAULTS.lng,
  };
}

const MAPS_HOSTS = ["maps.app.goo.gl", "goo.gl", "maps.google.com", "www.google.com", "google.com", "www.google.co.id", "google.co.id"];

/** Only Google Maps links are accepted (and followed when resolving short links). */
export function isGoogleMapsUrl(value: string) {
  try {
    const u = new URL(value);
    if (u.protocol !== "https:" || !MAPS_HOSTS.includes(u.hostname)) return false;
    if (u.hostname === "goo.gl") return u.pathname.startsWith("/maps");
    if (u.hostname.endsWith("google.com") || u.hostname.endsWith("google.co.id")) {
      return u.hostname.startsWith("maps.") || u.pathname.startsWith("/maps");
    }
    return true;
  } catch {
    return false;
  }
}

/** Pulls the place's coordinates out of a full Google Maps URL, if it carries them. */
export function coordsFromMapsUrl(url: string): { lat: number; lng: number } | null {
  const decoded = decodeURIComponent(url);
  // The place pin (!3d lat !4d lng) is more precise than the viewport centre (@lat,lng).
  const pin = decoded.match(/!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/);
  const at = decoded.match(/@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/);
  const q = decoded.match(/[?&](?:q|ll|query)=(-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)/);
  const m = pin ?? q ?? at;
  if (!m) return null;
  const lat = Number(m[1]);
  const lng = Number(m[2]);
  return Math.abs(lat) <= 90 && Math.abs(lng) <= 180 ? { lat, lng } : null;
}

/** src for the embedded map: pinned to the coordinates when known, else searched by address. */
export function studioEmbedSrc(loc: StudioLocation) {
  const q = loc.lat !== null && loc.lng !== null ? `${loc.lat},${loc.lng}` : `${loc.name}, ${loc.address}`;
  return `https://maps.google.com/maps?q=${encodeURIComponent(q)}&t=&z=16&ie=UTF8&iwloc=&output=embed`;
}
