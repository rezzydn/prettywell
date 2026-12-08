"use server";

import { revalidatePath } from "next/cache";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { assertAdmin } from "@/lib/admin-guard";
import { compactHomeContent, resolveHomeContent } from "@/lib/home-content";
import { HOME_KEY } from "@/lib/site-content";

export type ContentSaveState = { ok: boolean; message: string; at?: number } | null;

export async function saveHomeContent(_prev: ContentSaveState, form: FormData): Promise<ContentSaveState> {
  await assertAdmin();

  let parsed: unknown;
  try {
    parsed = JSON.parse(String(form.get("content") ?? ""));
  } catch {
    return { ok: false, message: "Data tidak terbaca. Muat ulang halaman lalu coba lagi." };
  }
  // Resolve first so invalid links and unknown keys are dropped, then keep only the changes.
  const value = compactHomeContent(resolveHomeContent(parsed)) as Prisma.InputJsonObject;

  try {
    await prisma.siteContent.upsert({
      where: { key: HOME_KEY },
      create: { key: HOME_KEY, value },
      update: { value },
    });
  } catch (err) {
    console.error("[content] save failed", err);
    return {
      ok: false,
      message: "Gagal menyimpan. Pastikan migrasi database sudah dijalankan (npm run db:migrate).",
    };
  }

  revalidatePath("/");
  revalidatePath("/admin/homepage");
  return { ok: true, message: "Beranda diperbarui.", at: Date.now() };
}
