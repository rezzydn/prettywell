"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { LIMITS, normalizeInstagram, normalizePhone } from "@/lib/seller-applications";

export type ApplyField = "name" | "city" | "phone" | "instagram" | "message";
export type ApplyState =
  | { ok: true; name: string }
  | { ok: false; errors: Partial<Record<ApplyField, string>>; message?: string }
  | null;

const text = (form: FormData, key: string) => String(form.get(key) ?? "").trim();

export async function submitSellerApplication(_prev: ApplyState, form: FormData): Promise<ApplyState> {
  const en = form.get("locale") === "en";
  const say = (id: string, english: string) => (en ? english : id);

  // Hidden field people never see; bots fill it. Pretend it worked.
  if (text(form, "website")) return { ok: true, name: "" };

  const name = text(form, "name");
  const city = text(form, "city");
  const phone = normalizePhone(text(form, "phone"));
  const instagram = normalizeInstagram(text(form, "instagram"));
  const message = text(form, "message");

  const errors: Partial<Record<ApplyField, string>> = {};
  if (name.length < 2) errors.name = say("Isi nama lengkapmu.", "Enter your full name.");
  else if (name.length > LIMITS.name) errors.name = say(`Maksimal ${LIMITS.name} karakter.`, `${LIMITS.name} characters max.`);
  if (city.length < 2) errors.city = say("Isi kota asalmu.", "Enter your city.");
  else if (city.length > LIMITS.city) errors.city = say(`Maksimal ${LIMITS.city} karakter.`, `${LIMITS.city} characters max.`);
  if (!phone) errors.phone = say("Nomor WhatsApp belum valid, contoh 0812 3456 7890.", "Enter a valid WhatsApp number, e.g. 0812 3456 7890.");
  if (instagram === null) errors.instagram = say("Username Instagram belum valid.", "That Instagram username isn't valid.");
  if (message.length < 10) errors.message = say("Ceritakan sedikit lagi, minimal 10 karakter.", "Tell us a little more, at least 10 characters.");
  else if (message.length > LIMITS.message) errors.message = say(`Maksimal ${LIMITS.message} karakter.`, `${LIMITS.message} characters max.`);
  if (Object.keys(errors).length || !phone || instagram === null) return { ok: false, errors };

  try {
    const since = new Date(Date.now() - 10 * 60_000);
    // A double click or a resend within 10 minutes counts as the same application.
    const recent = await prisma.sellerApplication.findFirst({ where: { phone, createdAt: { gte: since } }, select: { id: true } });
    if (recent) return { ok: true, name };
    // Flood guard: far more than this in 10 minutes is not real people.
    if ((await prisma.sellerApplication.count({ where: { createdAt: { gte: since } } })) >= 50) {
      return { ok: false, errors: {}, message: say("Sedang ramai. Coba lagi beberapa menit lagi.", "We're busy right now. Please try again in a few minutes.") };
    }
    await prisma.sellerApplication.create({
      data: { name, city, phone, instagram, message, locale: en ? "en" : "id" },
    });
  } catch (err) {
    console.error("[distributor] application save failed", err);
    return {
      ok: false,
      errors: {},
      message: say("Aplikasi belum terkirim. Coba lagi, atau hubungi kami lewat WhatsApp.", "Your application didn't go through. Try again, or reach us on WhatsApp."),
    };
  }

  revalidatePath("/admin/sellers");
  return { ok: true, name };
}
