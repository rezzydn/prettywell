"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { EMAIL_MAX, EMAIL_RE, addToNewsletter, type NewsletterSource } from "@/lib/newsletter";

export type SubscribeResult = { ok: true } | { ok: false; error: "invalid" | "busy" | "server" };

const SOURCES = new Set(["home", "footer", "register"]);

/**
 * Saves a newsletter signup. The answer is the same whether the email was new or already
 * on the list, so the form can't be used to check who subscribes.
 */
export async function subscribeNewsletter(input: { email: string; locale?: string; source?: string; website?: string }): Promise<SubscribeResult> {
  // Hidden field people never see; bots fill it. Pretend it worked.
  if (typeof input.website === "string" && input.website.trim()) return { ok: true };

  const email = String(input.email ?? "").trim().toLowerCase();
  if (!email || email.length > EMAIL_MAX || !EMAIL_RE.test(email)) return { ok: false, error: "invalid" };
  const locale = input.locale === "en" ? "en" : "id";
  const source = SOURCES.has(String(input.source)) ? String(input.source) : "home";

  try {
    if ((await addToNewsletter(email, { locale, source: source as NewsletterSource, cap: 200 })) === "busy") {
      return { ok: false, error: "busy" };
    }
  } catch (err) {
    console.error("[newsletter] subscribe failed", err);
    return { ok: false, error: "server" };
  }

  revalidatePath("/admin/newsletter");
  return { ok: true };
}

export type UnsubscribeState = { done: boolean; error?: string } | null;

/** Behind a button, not the link itself, so email scanners opening the link don't unsubscribe people. */
export async function unsubscribeNewsletter(_prev: UnsubscribeState, form: FormData): Promise<UnsubscribeState> {
  const token = String(form.get("token") ?? "");
  if (!token || token.length > 100) return { done: false, error: "Link berhenti berlangganan tidak valid." };
  try {
    const row = await prisma.newsletterSubscriber.findUnique({ where: { token }, select: { id: true, status: true } });
    if (!row) return { done: false, error: "Link berhenti berlangganan tidak valid." };
    if (row.status === "SUBSCRIBED") {
      await prisma.newsletterSubscriber.update({ where: { id: row.id }, data: { status: "UNSUBSCRIBED", unsubscribedAt: new Date() } });
      revalidatePath("/admin/newsletter");
    }
    return { done: true };
  } catch (err) {
    console.error("[newsletter] unsubscribe failed", err);
    return { done: false, error: "Belum berhasil. Coba lagi sebentar lagi." };
  }
}
