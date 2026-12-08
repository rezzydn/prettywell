"use server";

import { revalidatePath } from "next/cache";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { assertAdmin } from "@/lib/admin-guard";
import { normalizeCode } from "@/lib/promo";

export type SaveState = { ok: boolean; message: string } | null;

const int = (v: FormDataEntryValue | null) => {
  const s = String(v ?? "").replace(/[^\d]/g, "");
  return s ? Number(s) : null;
};
// <input type="date"> gives YYYY-MM-DD; treat as Jakarta (WIB, UTC+7) calendar days.
const day = (v: FormDataEntryValue | null, endOfDay = false) => {
  const s = String(v ?? "");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return null;
  return new Date(`${s}T${endOfDay ? "23:59:59" : "00:00:00"}+07:00`);
};

export async function savePromo(_prev: SaveState, form: FormData): Promise<SaveState> {
  await assertAdmin();

  const original = String(form.get("original") ?? "");
  const code = normalizeCode(String(form.get("code") ?? ""));
  const type = form.get("type") === "PERCENT" ? "PERCENT" : "FIXED";
  const value = int(form.get("value"));
  const data = {
    description: String(form.get("description") ?? "").trim().slice(0, 200),
    type,
    value: value ?? 0,
    maxDiscount: type === "PERCENT" ? int(form.get("maxDiscount")) : null,
    minSubtotal: int(form.get("minSubtotal")) ?? 0,
    usageLimit: int(form.get("usageLimit")),
    isActive: form.get("isActive") === "on",
    startsAt: day(form.get("startsAt")),
    endsAt: day(form.get("endsAt"), true),
  } as const;

  if (!/^[A-Z0-9_-]{3,40}$/.test(code)) {
    return { ok: false, message: "Kode 3–40 karakter: huruf, angka, - atau _." };
  }
  if (!value || value < 1) return { ok: false, message: "Nilai diskon wajib diisi." };
  if (type === "PERCENT" && value > 100) return { ok: false, message: "Persen maksimal 100." };
  if (data.startsAt && data.endsAt && data.endsAt < data.startsAt) {
    return { ok: false, message: "Tanggal berakhir harus setelah tanggal mulai." };
  }

  try {
    if (original) {
      // Renaming the code cascades to orders that used it.
      await prisma.promoCode.update({ where: { code: original }, data: { code, ...data } });
    } else {
      await prisma.promoCode.create({ data: { code, ...data } });
    }
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      return { ok: false, message: `Kode ${code} sudah ada.` };
    }
    throw err;
  }

  revalidatePath("/admin/discounts");
  return { ok: true, message: `${code} tersimpan.` };
}

export async function setPromoActive(code: string, isActive: boolean) {
  await assertAdmin();
  await prisma.promoCode.update({ where: { code }, data: { isActive } });
  revalidatePath("/admin/discounts");
}
