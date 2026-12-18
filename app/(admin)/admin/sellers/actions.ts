"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { assertAdmin } from "@/lib/admin-guard";
import { LIMITS, isApplicationStatus } from "@/lib/seller-applications";

export type NoteState = { ok: boolean; message: string; at?: number } | null;

const refresh = () => {
  revalidatePath("/admin/sellers");
  revalidatePath("/admin", "layout"); // sidebar count
};

export async function setApplicationStatus(id: string, status: string) {
  await assertAdmin();
  if (!isApplicationStatus(status)) return;
  await prisma.sellerApplication.update({ where: { id }, data: { status } });
  refresh();
}

export async function saveApplicationNote(id: string, _prev: NoteState, form: FormData): Promise<NoteState> {
  await assertAdmin();
  const note = String(form.get("note") ?? "").trim().slice(0, LIMITS.note);
  try {
    await prisma.sellerApplication.update({ where: { id }, data: { note } });
  } catch (err) {
    console.error("[sellers] note save failed", err);
    return { ok: false, message: "Catatan gagal disimpan." };
  }
  revalidatePath("/admin/sellers");
  return { ok: true, message: "Tersimpan", at: Date.now() };
}

export async function deleteApplication(id: string) {
  await assertAdmin();
  await prisma.sellerApplication.delete({ where: { id } }).catch(() => null);
  refresh();
}
