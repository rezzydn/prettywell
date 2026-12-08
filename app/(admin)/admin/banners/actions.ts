"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { assertAdmin } from "@/lib/admin-guard";
import { safeHref } from "@/lib/home-content";

export type BannerSaveState = { ok: boolean; message: string; field?: string } | null;

const text = (f: FormData, k: string, max = 600) => String(f.get(k) ?? "").trim().slice(0, max);

function refresh() {
  revalidatePath("/");
  revalidatePath("/admin/banners");
}

export async function saveBanner(_prev: BannerSaveState, form: FormData): Promise<BannerSaveState> {
  await assertAdmin();

  const id = text(form, "id", 64);
  const image = text(form, "image", 300);
  const ctaHref = safeHref(text(form, "ctaHref"));
  const data = {
    eyebrowId: text(form, "eyebrowId", 80),
    eyebrowEn: text(form, "eyebrowEn", 80),
    titleId: text(form, "titleId", 160),
    titleEn: text(form, "titleEn", 160),
    bodyId: text(form, "bodyId"),
    bodyEn: text(form, "bodyEn"),
    ctaId: text(form, "ctaId", 60),
    ctaEn: text(form, "ctaEn", 60),
    isActive: form.get("isActive") === "on",
  };

  if (!data.titleId) return { ok: false, message: "Judul (ID) wajib diisi.", field: "titleId" };
  if (!data.ctaId) return { ok: false, message: "Teks tombol (ID) wajib diisi.", field: "ctaId" };
  if (!ctaHref) {
    return { ok: false, message: "Tautan harus diawali / (halaman situs) atau https://.", field: "ctaHref" };
  }
  if (!image) return { ok: false, message: "Unggah gambar banner.", field: "image" };

  // English falls back to Indonesian so the EN site never shows an empty banner.
  const full = {
    ...data,
    eyebrowEn: data.eyebrowEn || data.eyebrowId,
    titleEn: data.titleEn || data.titleId,
    bodyEn: data.bodyEn || data.bodyId,
    ctaEn: data.ctaEn || data.ctaId,
    image,
    ctaHref,
  };

  if (id) {
    await prisma.banner.update({ where: { id }, data: full });
  } else {
    const last = await prisma.banner.aggregate({ _max: { sortOrder: true } });
    await prisma.banner.create({
      data: { id: `b-${randomUUID().slice(0, 8)}`, sortOrder: (last._max.sortOrder ?? 0) + 1, ...full },
    });
  }
  refresh();
  return { ok: true, message: "Banner tersimpan." };
}

export async function setBannerActive(id: string, isActive: boolean) {
  await assertAdmin();
  await prisma.banner.update({ where: { id }, data: { isActive } });
  refresh();
}

export async function deleteBanner(id: string) {
  await assertAdmin();
  await prisma.banner.delete({ where: { id } });
  refresh();
}

/** Swap with the neighbour above (-1) or below (+1), renumbering so the order is always dense. */
export async function moveBanner(id: string, dir: -1 | 1) {
  await assertAdmin();
  await prisma.$transaction(async (tx) => {
    const rows = await tx.banner.findMany({ orderBy: [{ sortOrder: "asc" }, { id: "asc" }], select: { id: true } });
    const i = rows.findIndex((r) => r.id === id);
    const j = i + dir;
    if (i < 0 || j < 0 || j >= rows.length) return;
    [rows[i], rows[j]] = [rows[j], rows[i]];
    for (const [n, r] of rows.entries()) {
      await tx.banner.update({ where: { id: r.id }, data: { sortOrder: n } });
    }
  });
  refresh();
}
