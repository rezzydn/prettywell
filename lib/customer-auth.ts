import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { cache } from "react";
import { cookies } from "next/headers";
import type { Customer, CustomerTokenKind, Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { FULFILLABLE } from "@/lib/admin-orders";
export { PASSWORD_MIN, burnPasswordCheck, hashPassword, verifyPassword } from "@/lib/password";
import { RULES_DEFAULTS, RULES_KEY, perkFor, resolveRules, tierFor, type MemberPerk, type MembershipRules } from "@/lib/membership";

/**
 * Customer accounts (shop side). Server only.
 *
 * Passwords: scrypt with a random salt. Sessions: an HTTP-only cookie
 * `<customerId>.<sessionVersion>.<expiry>.<hmac>`; bumping sessionVersion (password change or
 * reset) signs out every other device. Secret: CUSTOMER_SESSION_SECRET, else derived from
 * ADMIN_SESSION_SECRET with its own label, so the two cookies can never be swapped.
 */

export const MEMBER_COOKIE = "pw_member";
const SESSION_SECONDS = 60 * 60 * 24 * 30; // 30 days
const LOCK_AFTER = 5;
const LOCK_MINUTES = 15;

function secret() {
  const own = process.env.CUSTOMER_SESSION_SECRET;
  if (own) return own;
  const admin = process.env.ADMIN_SESSION_SECRET;
  return admin ? createHash("sha256").update(`pw-member-session:${admin}`).digest("hex") : null;
}

export const accountsEnabled = () => secret() !== null;

const sign = (payload: string, key: string) => createHmac("sha256", key).update(payload).digest("base64url");

export function setMemberSession(c: Pick<Customer, "id" | "sessionVersion">) {
  const key = secret();
  if (!key) throw new Error("Customer sessions need CUSTOMER_SESSION_SECRET or ADMIN_SESSION_SECRET");
  const payload = `${c.id}.${c.sessionVersion}.${Math.floor(Date.now() / 1000) + SESSION_SECONDS}`;
  cookies().set(MEMBER_COOKIE, `${payload}.${sign(payload, key)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_SECONDS,
  });
}

export function clearMemberSession() {
  cookies().delete(MEMBER_COOKIE);
}

/** The logged-in customer, or null. Checked against the database on every request. */
export const getCurrentCustomer = cache(async (): Promise<Customer | null> => {
  const key = secret();
  const raw = cookies().get(MEMBER_COOKIE)?.value;
  if (!key || !raw) return null;
  const parts = raw.split(".");
  if (parts.length !== 4) return null;
  const [id, version, exp, sig] = parts;
  const expected = sign(`${id}.${version}.${exp}`, key);
  if (sig.length !== expected.length || !timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  if (!(Number(exp) > Date.now() / 1000)) return null;
  try {
    const c = await prisma.customer.findUnique({ where: { id } });
    return c && String(c.sessionVersion) === version ? c : null;
  } catch (err) {
    console.error("[account] session lookup failed", err);
    return null;
  }
});

// ----- Login throttling ------------------------------------------------------------------

export const isLocked = (c: Pick<Customer, "lockedUntil">) => !!c.lockedUntil && c.lockedUntil > new Date();

export async function recordFailedLogin(c: Pick<Customer, "id" | "failedLogins">) {
  const failed = c.failedLogins + 1;
  await prisma.customer.update({
    where: { id: c.id },
    data:
      failed >= LOCK_AFTER
        ? { failedLogins: 0, lockedUntil: new Date(Date.now() + LOCK_MINUTES * 60_000) }
        : { failedLogins: failed },
  });
}

export const LOCK_MESSAGE = `Terlalu banyak percobaan. Coba lagi dalam ${LOCK_MINUTES} menit.`;

// ----- One-time links ----------------------------------------------------------------------

const tokenHash = (raw: string) => createHash("sha256").update(raw).digest("hex");

/** Creates a one-time token (older unused ones of the same kind stop working). Returns the raw token. */
export async function createCustomerToken(customerId: string, kind: CustomerTokenKind, ttlMinutes: number) {
  const raw = randomBytes(32).toString("base64url");
  await prisma.$transaction([
    prisma.customerToken.updateMany({ where: { customerId, kind, usedAt: null }, data: { usedAt: new Date() } }),
    prisma.customerToken.create({
      data: { customerId, kind, tokenHash: tokenHash(raw), expiresAt: new Date(Date.now() + ttlMinutes * 60_000) },
    }),
  ]);
  return raw;
}

/** The token's customer if it is valid, unused and unexpired (does not use it up). */
export async function peekCustomerToken(raw: string, kind: CustomerTokenKind) {
  if (!raw || raw.length > 100) return null;
  const t = await prisma.customerToken.findUnique({ where: { tokenHash: tokenHash(raw) }, include: { customer: true } });
  return t && t.kind === kind && !t.usedAt && t.expiresAt > new Date() ? t : null;
}

/** Marks the token used; false if someone used it first. */
export async function consumeCustomerToken(id: string, tx: Prisma.TransactionClient = prisma) {
  const { count } = await tx.customerToken.updateMany({ where: { id, usedAt: null }, data: { usedAt: new Date() } });
  return count === 1;
}

// ----- Membership status -------------------------------------------------------------------

export const getMembershipRules = cache(async (): Promise<MembershipRules> => {
  try {
    const row = await prisma.siteContent.findUnique({ where: { key: RULES_KEY } });
    return resolveRules(row?.value);
  } catch (err) {
    console.error("[membership] rules unavailable, using defaults", err);
    return RULES_DEFAULTS;
  }
});

/**
 * Orders that count for a member: those placed while logged in, plus guest orders with the
 * same email once the email is confirmed (so nobody can claim someone else's history).
 */
export function memberOrdersWhere(c: Pick<Customer, "id" | "email" | "emailVerifiedAt">): Prisma.OrderWhereInput {
  return { OR: [{ customerId: c.id }, ...(c.emailVerifiedAt ? [{ email: c.email }] : [])] };
}

export type MemberStatus = {
  purchases: number;
  spend: number;
  perk: MemberPerk;
  rules: MembershipRules;
};

export async function getMemberStatus(c: Customer, db: Prisma.TransactionClient = prisma): Promise<MemberStatus> {
  const [rules, agg] = await Promise.all([
    getMembershipRules(),
    db.order.aggregate({ where: { AND: [memberOrdersWhere(c), FULFILLABLE] }, _count: true, _sum: { total: true } }),
  ]);
  const purchases = agg._count;
  const tier = tierFor(purchases, c.innerCircle, rules);
  return { purchases, spend: agg._sum.total ?? 0, perk: perkFor(tier, purchases, rules), rules };
}
