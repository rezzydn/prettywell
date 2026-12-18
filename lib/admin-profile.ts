/**
 * The studio's admin profile (Pengaturan → Profil admin), stored in SiteContent.
 * There is one admin login (ADMIN_USER / ADMIN_PASSWORD in the environment); this is only the
 * name and contact details shown in the studio, not the login itself.
 * Client-safe; the database read is getAdminProfile in lib/site-content.
 */
export const PROFILE_KEY = "admin:profile";

export type AdminProfile = { name: string; email: string; phone: string };

export const PROFILE_LIMITS = { name: 60, email: 120 } as const;
export const PROFILE_DEFAULTS: AdminProfile = { name: "", email: "info@prettywell.shop", phone: "" };

export function resolveAdminProfile(raw: unknown): AdminProfile {
  const o = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
  return {
    name: str(o.name, PROFILE_LIMITS.name),
    email: str(o.email, PROFILE_LIMITS.email) || PROFILE_DEFAULTS.email,
    phone: str(o.phone, 20),
  };
}

/** "Intan Kurnia" → "IK"; falls back to the first two letters of the login name. */
export function profileInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return (parts.length > 1 ? parts[0][0] + parts[1][0] : name.slice(0, 2)).toUpperCase();
}
