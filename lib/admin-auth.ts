/**
 * Admin studio sessions: a login form (app/(admin-auth)/admin/login) sets an HTTP-only
 * cookie holding `<username>.<expiry>.<signature>`, signed with HMAC-SHA256.
 * Web Crypto only, so it runs in middleware (edge) and server actions (node) alike.
 *
 * Env: ADMIN_USER, ADMIN_PASSWORD, ADMIN_SESSION_SECRET. The password is mixed into the
 * signing key, so changing it signs everyone out. With no password/secret the studio stays closed.
 */
export const ADMIN_COOKIE = "pw_admin";
export const SESSION_SECONDS = 60 * 60 * 12; // 12 hours

const enc = new TextEncoder();

export function adminConfigured() {
  return Boolean(process.env.ADMIN_PASSWORD && process.env.ADMIN_SESSION_SECRET);
}

function adminUser() {
  return process.env.ADMIN_USER || "admin";
}

/** Constant-time string comparison (no early exit on mismatch). */
export function safeEqual(a: string, b: string) {
  let diff = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  }
  return diff === 0;
}

async function sign(payload: string) {
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(`${process.env.ADMIN_SESSION_SECRET}:${process.env.ADMIN_PASSWORD}`),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = new Uint8Array(await crypto.subtle.sign("HMAC", key, enc.encode(payload)));
  return btoa(String.fromCharCode(...sig)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function checkCredentials(username: string, password: string) {
  if (!adminConfigured()) return false;
  // Evaluate both so timing doesn't reveal which half was wrong.
  const userOk = safeEqual(username, adminUser());
  const passOk = safeEqual(password, process.env.ADMIN_PASSWORD!);
  return userOk && passOk;
}

export async function createSessionToken(now = Date.now()) {
  const payload = `${adminUser()}.${Math.floor(now / 1000) + SESSION_SECONDS}`;
  return `${payload}.${await sign(payload)}`;
}

export async function verifySessionToken(token: string | undefined | null, now = Date.now()) {
  if (!token || !adminConfigured()) return false;
  const lastDot = token.lastIndexOf(".");
  if (lastDot < 0) return false;
  const payload = token.slice(0, lastDot);
  const [user, exp] = payload.split(".");
  if (user !== adminUser() || !(Number(exp) * 1000 > now)) return false;
  return safeEqual(token.slice(lastDot + 1), await sign(payload));
}
