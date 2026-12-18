import type { ApplicationStatus } from "@prisma/client";

/** Client-safe helpers shared by the /distributor form and the admin list. */

export const APPLICATION_STATUSES: ApplicationStatus[] = ["NEW", "CONTACTED", "APPROVED", "REJECTED"];

export const STATUS_LABEL: Record<ApplicationStatus, string> = {
  NEW: "Baru",
  CONTACTED: "Dihubungi",
  APPROVED: "Diterima",
  REJECTED: "Ditolak",
};

export const STATUS_TONE: Record<ApplicationStatus, "info" | "warn" | "pos" | "neutral"> = {
  NEW: "info",
  CONTACTED: "warn",
  APPROVED: "pos",
  REJECTED: "neutral",
};

export const isApplicationStatus = (v: unknown): v is ApplicationStatus =>
  typeof v === "string" && (APPLICATION_STATUSES as string[]).includes(v);

export const LIMITS = { name: 80, city: 60, instagram: 30, message: 1500, note: 1000 } as const;

/**
 * Indonesian mobile number to 62… digits, or null when it can't be one.
 * Accepts 0812…, 812…, +62 812…, 62812… with any spaces or dashes.
 */
export function normalizePhone(raw: string): string | null {
  let d = raw.replace(/\D/g, "");
  if (d.startsWith("0")) d = "62" + d.slice(1);
  else if (d.startsWith("8")) d = "62" + d;
  return /^628\d{7,11}$/.test(d) ? d : null;
}

/** "62812…" → "+62 812-3456-7890" for reading, not for links. */
export function formatPhone(d: string) {
  const local = d.slice(2);
  return `+62 ${local.slice(0, 3)}-${local.slice(3, 7)}-${local.slice(7)}`.replace(/-$/, "");
}

/** Instagram handle without "@" or URL, or "" when blank. null = not a valid handle. */
export function normalizeInstagram(raw: string): string | null {
  const s = raw
    .trim()
    .replace(/^https?:\/\/(www\.)?instagram\.com\//i, "")
    .replace(/^@/, "")
    .replace(/\/.*$/, "");
  if (!s) return "";
  return /^[A-Za-z0-9._]{1,30}$/.test(s) ? s : null;
}
