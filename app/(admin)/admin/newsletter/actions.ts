"use server";

import { revalidatePath } from "next/cache";
import { assertAdmin } from "@/lib/admin-guard";
import { prisma } from "@/lib/db";

export type SubscriberActionResult = { ok: true } | { ok: false; message: string };

/** For someone who asks by WhatsApp or email to stop receiving the newsletter. */
export async function adminUnsubscribe(id: string): Promise<SubscriberActionResult> {
  await assertAdmin();
  try {
    await prisma.newsletterSubscriber.updateMany({
      where: { id, status: "SUBSCRIBED" },
      data: { status: "UNSUBSCRIBED", unsubscribedAt: new Date() },
    });
  } catch (err) {
    console.error("[newsletter] admin unsubscribe failed", err);
    return { ok: false, message: "Belum berhasil. Coba lagi." };
  }
  revalidatePath("/admin/newsletter");
  return { ok: true };
}

/** Removes the email completely, for someone who asks for their data to be deleted. */
export async function adminDeleteSubscriber(id: string): Promise<SubscriberActionResult> {
  await assertAdmin();
  try {
    await prisma.newsletterSubscriber.deleteMany({ where: { id } });
  } catch (err) {
    console.error("[newsletter] delete failed", err);
    return { ok: false, message: "Belum berhasil. Coba lagi." };
  }
  revalidatePath("/admin/newsletter");
  return { ok: true };
}
