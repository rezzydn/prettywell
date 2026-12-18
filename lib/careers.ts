import type { JobType } from "@prisma/client";

/** Client-safe helpers shared by /careers, the apply form and the admin. */

export const JOB_TYPES: JobType[] = ["FULL_TIME", "PART_TIME", "CONTRACT", "INTERNSHIP", "FREELANCE"];

export const JOB_TYPE_LABEL: Record<JobType, { id: string; en: string }> = {
  FULL_TIME: { id: "Penuh waktu", en: "Full-time" },
  PART_TIME: { id: "Paruh waktu", en: "Part-time" },
  CONTRACT: { id: "Kontrak", en: "Contract" },
  INTERNSHIP: { id: "Magang", en: "Internship" },
  FREELANCE: { id: "Lepas", en: "Freelance" },
};

export const isJobType = (v: unknown): v is JobType => typeof v === "string" && (JOB_TYPES as string[]).includes(v);

export const JOB_LIMITS = {
  title: 80,
  department: 40,
  location: 40,
  summary: 240,
  description: 6000,
} as const;

/** Uploaded CV limit; keep under next.config serverActions.bodySizeLimit (6 MB). */
export const CV_MAX_BYTES = 5 * 1024 * 1024;

export const APPLY_LIMITS = { name: 80, email: 120, city: 60, url: 300, message: 2000 } as const;

/** Title used for applications without a job. */
export const OPEN_APPLICATION = { id: "Lamaran umum", en: "Open application" } as const;

/** URL-safe slug from a title. */
export function jobSlug(title: string) {
  return (
    title
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) || "lowongan"
  );
}

/** Only http(s) links, at most APPLY_LIMITS.url long. "" when blank, null when invalid. */
export function safeUrl(raw: string): string | null {
  const s = raw.trim();
  if (!s) return "";
  if (s.length > APPLY_LIMITS.url) return null;
  try {
    const u = new URL(/^https?:\/\//i.test(s) ? s : `https://${s}`);
    if (u.protocol !== "https:" && u.protocol !== "http:") return null;
    if (!u.hostname.includes(".")) return null;
    return u.toString();
  } catch {
    return null;
  }
}

export const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) && v.length <= APPLY_LIMITS.email;
