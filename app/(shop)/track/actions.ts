"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";

export type TrackState = { error: "missing" | "notFound" | "server" } | null;

const digits62 = (v: string) => {
  let d = v.replace(/\D/g, "");
  if (d.startsWith("0")) d = "62" + d.slice(1);
  else if (d.startsWith("8")) d = "62" + d;
  return d;
};

/** Order number plus the email or phone used at checkout opens the buyer's order page. */
export async function findOrder(_prev: TrackState, form: FormData): Promise<TrackState> {
  const number = String(form.get("number") ?? "").trim().toUpperCase().replace(/\s+/g, "");
  const contact = String(form.get("contact") ?? "").trim();
  if (!number || !contact) return { error: "missing" };

  let id: string | null = null;
  try {
    const order = await prisma.order.findUnique({ where: { number }, select: { id: true, email: true, phone: true } });
    // Same answer whether the number or the contact is wrong, so neither can be probed alone.
    if (order) {
      const byEmail = contact.includes("@") && order.email.toLowerCase() === contact.toLowerCase();
      const byPhone = !contact.includes("@") && digits62(contact).length >= 10 && digits62(contact) === digits62(order.phone);
      if (byEmail || byPhone) id = order.id;
    }
  } catch (err) {
    console.error("[track] lookup failed", err);
    return { error: "server" };
  }
  if (!id) return { error: "notFound" };
  redirect(`/order/${id}`);
}
