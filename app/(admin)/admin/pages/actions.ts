"use server";

import { revalidatePath } from "next/cache";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { assertAdmin } from "@/lib/admin-guard";
import { PAGES, isPageSlug, pageKey } from "@/lib/pages";
import { compactPage, resolvePage } from "@/lib/pages/schema";
import type { ContentSaveState } from "@/app/(admin)/admin/homepage/actions";

/** Bound to a page slug in the editor: savePageContent.bind(null, slug). */
export async function savePageContent(slug: string, _prev: ContentSaveState, form: FormData): Promise<ContentSaveState> {
  await assertAdmin();
  if (!isPageSlug(slug)) return { ok: false, message: "Halaman tidak dikenal." };
  const { schema, defaults } = PAGES[slug];

  let parsed: unknown;
  try {
    parsed = JSON.parse(String(form.get("content") ?? ""));
  } catch {
    return { ok: false, message: "Data tidak terbaca. Muat ulang halaman lalu coba lagi." };
  }
  // Resolve first so invalid links, images and unknown keys are dropped, then keep only the changes.
  const value = compactPage(schema, defaults, resolvePage(schema, defaults, parsed)) as Prisma.InputJsonObject;
  const key = pageKey(slug);

  try {
    await prisma.siteContent.upsert({ where: { key }, create: { key, value }, update: { value } });
  } catch (err) {
    console.error("[content] page save failed", err);
    return { ok: false, message: "Gagal menyimpan. Coba lagi sebentar lagi." };
  }

  revalidatePath(schema.path);
  revalidatePath("/admin/pages");
  revalidatePath(`/admin/pages/${slug}`);
  return { ok: true, message: `${schema.name} diperbarui.`, at: Date.now() };
}
