import { randomBytes } from "node:crypto";
import { Prisma, type NewsletterStatus } from "@prisma/client";
import { prisma } from "@/lib/db";
import { siteUrl } from "@/lib/email";

export const EMAIL_MAX = 254;
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Random, URL-safe; goes in unsubscribe links. */
export const newUnsubscribeToken = () => randomBytes(24).toString("base64url");

/** For the footer of future newsletter emails. */
export const unsubscribeUrl = (token: string) => siteUrl(`/newsletter/unsubscribe?token=${encodeURIComponent(token)}`);

export const NEWSLETTER_TABS = [
  { key: "active", label: "Berlangganan" },
  { key: "left", label: "Berhenti" },
  { key: "all", label: "Semua" },
] as const;
export type NewsletterTab = (typeof NEWSLETTER_TABS)[number]["key"];
export const isNewsletterTab = (v: unknown): v is NewsletterTab => NEWSLETTER_TABS.some((t) => t.key === v);

const TAB_STATUS: Record<NewsletterTab, NewsletterStatus | undefined> = {
  active: "SUBSCRIBED",
  left: "UNSUBSCRIBED",
  all: undefined,
};

export function newsletterWhere(tab: NewsletterTab, q: string): Prisma.NewsletterSubscriberWhereInput {
  return {
    ...(TAB_STATUS[tab] ? { status: TAB_STATUS[tab] } : {}),
    ...(q ? { email: { contains: q.toLowerCase(), mode: "insensitive" } } : {}),
  };
}

export type SubscriberRow = {
  id: string;
  email: string;
  locale: string;
  source: string;
  status: NewsletterStatus;
  subscribedAt: Date;
  unsubscribedAt: Date | null;
  /** Has a member account with this email. */
  member: boolean;
};

const SELECT = { id: true, email: true, locale: true, source: true, status: true, subscribedAt: true, unsubscribedAt: true } as const;

/** Newest signups first; marks which emails also have a member account. */
export async function listSubscribers(where: Prisma.NewsletterSubscriberWhereInput, take?: number, skip?: number): Promise<SubscriberRow[]> {
  const rows = await prisma.newsletterSubscriber.findMany({ where, select: SELECT, orderBy: { subscribedAt: "desc" }, take, skip });
  if (!rows.length) return [];
  const members = await prisma.customer
    .findMany({ where: { email: { in: rows.map((r) => r.email) } }, select: { email: true } })
    .catch(() => []);
  const set = new Set(members.map((m) => m.email));
  return rows.map((r) => ({ ...r, member: set.has(r.email) }));
}

export async function newsletterSummary() {
  const since = new Date(Date.now() - 30 * 86_400_000);
  const [active, left, last30] = await Promise.all([
    prisma.newsletterSubscriber.count({ where: { status: "SUBSCRIBED" } }),
    prisma.newsletterSubscriber.count({ where: { status: "UNSUBSCRIBED" } }),
    prisma.newsletterSubscriber.count({ where: { status: "SUBSCRIBED", subscribedAt: { gte: since } } }),
  ]);
  return { active, left, last30, all: active + left };
}

export const SOURCE_LABEL: Record<string, string> = { home: "Beranda", footer: "Footer", register: "Daftar akun" };

export type NewsletterSource = "home" | "footer" | "register";

/**
 * Adds an email to the list, or re-subscribes it if it had left. Already subscribed: no change.
 * `cap` (public form only) refuses when far more signups than real people arrived in the last hour.
 */
export async function addToNewsletter(
  email: string,
  opts: { locale: "id" | "en"; source: NewsletterSource; cap?: number },
): Promise<"ok" | "busy"> {
  const existing = await prisma.newsletterSubscriber.findUnique({ where: { email }, select: { id: true, status: true } });
  if (existing?.status === "SUBSCRIBED") return "ok";
  if (opts.cap) {
    const since = new Date(Date.now() - 60 * 60_000);
    if ((await prisma.newsletterSubscriber.count({ where: { subscribedAt: { gte: since } } })) >= opts.cap) return "busy";
  }
  try {
    if (existing) {
      await prisma.newsletterSubscriber.update({
        where: { id: existing.id },
        data: { status: "SUBSCRIBED", subscribedAt: new Date(), unsubscribedAt: null, locale: opts.locale, source: opts.source },
      });
    } else {
      await prisma.newsletterSubscriber.create({ data: { email, locale: opts.locale, source: opts.source, token: newUnsubscribeToken() } });
    }
  } catch (err) {
    // Two submits at once: the other one already saved it.
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") return "ok";
    throw err;
  }
  return "ok";
}
