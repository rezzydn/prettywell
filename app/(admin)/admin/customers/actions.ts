"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { assertAdmin } from "@/lib/admin-guard";
import { createCustomerToken } from "@/lib/customer-auth";
import { siteUrl } from "@/lib/email";

const refresh = () => revalidatePath("/admin/customers");

/** Inner Circle is granted by the team, not earned automatically. */
export async function setInnerCircle(customerId: string, on: boolean) {
  await assertAdmin();
  await prisma.customer.update({ where: { id: customerId }, data: { innerCircle: on } });
  refresh();
}

/**
 * Confirms the email by hand (e.g. after the customer messaged from it). Guest orders with
 * that email then count for the account.
 */
export async function verifyCustomerEmail(customerId: string) {
  await assertAdmin();
  await prisma.customer.update({ where: { id: customerId }, data: { emailVerifiedAt: new Date() } });
  refresh();
}

/** A one-time reset link (valid 24 hours) for the team to send on WhatsApp. */
export async function createResetLink(customerId: string): Promise<{ ok: true; url: string } | { ok: false; message: string }> {
  await assertAdmin();
  const exists = await prisma.customer.count({ where: { id: customerId } });
  if (!exists) return { ok: false, message: "Akun tidak ditemukan." };
  const token = await createCustomerToken(customerId, "RESET_PASSWORD", 60 * 24);
  return { ok: true, url: siteUrl(`/account/reset?token=${token}`) };
}
