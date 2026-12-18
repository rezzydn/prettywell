/**
 * Couriers the admin can pick when shipping. `track` is the courier's own tracking page; the
 * buyer copies the resi and pastes it there (none of them take the number in the URL reliably).
 */
export const COURIERS = {
  jne: { name: "JNE", track: "https://www.jne.co.id/tracking-package" },
  jnt: { name: "J&T Express", track: "https://jet.co.id/track" },
  sicepat: { name: "SiCepat", track: "https://www.sicepat.com/checkAwb" },
  anteraja: { name: "AnterAja", track: "https://anteraja.id/tracking" },
  ninja: { name: "Ninja Xpress", track: "https://www.ninjaxpress.co/id-id/tracking" },
  spx: { name: "SPX Express", track: "https://spx.co.id/track" },
  idexpress: { name: "ID Express", track: "https://idexpress.com/lacak-paket/" },
  lion: { name: "Lion Parcel", track: "https://lionparcel.com/track/stt" },
  tiki: { name: "TIKI", track: "https://www.tiki.id/id/track" },
  pos: { name: "Pos Indonesia", track: "https://www.posindonesia.co.id/id/tracking" },
  other: { name: "Kurir lain", track: null },
} as const satisfies Record<string, { name: string; track: string | null }>;

export type CourierKey = keyof typeof COURIERS;

export const isCourier = (v: unknown): v is CourierKey => typeof v === "string" && v in COURIERS;

export const courierName = (k: string | null) => (k && isCourier(k) ? COURIERS[k].name : k ?? "");
export const courierTrackUrl = (k: string | null) => (k && isCourier(k) ? COURIERS[k].track : null);

/** Resi as entered: trimmed, upper-cased, inner spaces removed. null when it can't be one. */
export function normalizeResi(raw: string) {
  const s = raw.replace(/\s+/g, "").toUpperCase();
  return /^[A-Z0-9-]{6,40}$/.test(s) ? s : null;
}
