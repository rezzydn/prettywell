"use server";

import { revalidatePath } from "next/cache";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { assertAdmin } from "@/lib/admin-guard";
import { deletePrivateFile } from "@/lib/storage";
import { JOB_LIMITS, isJobType, jobSlug } from "@/lib/careers";
import { parseRich, richToPlain, serializeRich } from "@/lib/rich-text";
import { LIMITS, isApplicationStatus } from "@/lib/seller-applications";
import type { NoteState } from "@/app/(admin)/admin/sellers/actions";

export type JobSaveState = { ok: boolean; message: string; id?: string } | null;

const RESERVED = new Set(["apply"]);
const text = (form: FormData, key: string, max: number) => String(form.get(key) ?? "").trim().slice(0, max);

const refreshPublic = (slug?: string | null) => {
  revalidatePath("/careers");
  if (slug) revalidatePath(`/careers/${slug}`);
  revalidatePath("/admin/careers");
};

export async function saveJob(_prev: JobSaveState, form: FormData): Promise<JobSaveState> {
  await assertAdmin();
  const id = String(form.get("id") ?? "");
  const titleId = text(form, "titleId", JOB_LIMITS.title);
  const type = form.get("type");
  // The editor sends JSON blocks; re-validate them so only the safe subset is stored.
  const blocks = parseRich(String(form.get("descriptionId") ?? "").slice(0, 200_000));
  const plain = richToPlain(blocks);
  // /careers is Indonesian only, so the English columns stay empty.
  const data = {
    titleId,
    titleEn: "",
    department: text(form, "department", JOB_LIMITS.department),
    location: text(form, "location", JOB_LIMITS.location),
    summaryId: text(form, "summaryId", JOB_LIMITS.summary),
    summaryEn: "",
    descriptionId: serializeRich(blocks),
    descriptionEn: "",
    isOpen: form.get("isOpen") === "on",
    sortOrder: Number.parseInt(String(form.get("sortOrder") ?? "0"), 10) || 0,
  };

  if (titleId.length < 3) return { ok: false, message: "Judul posisi wajib diisi." };
  if (!isJobType(type)) return { ok: false, message: "Pilih jenis pekerjaan." };
  if (!data.department) return { ok: false, message: "Isi divisi atau tim." };
  if (!data.location) return { ok: false, message: "Isi lokasi kerja." };
  if (plain.length < 20) return { ok: false, message: "Deskripsi minimal 20 karakter." };
  if (plain.length > JOB_LIMITS.description) {
    return { ok: false, message: `Deskripsi terlalu panjang (${plain.length} dari ${JOB_LIMITS.description} karakter).` };
  }

  const wanted = jobSlug(text(form, "slug", 60) || titleId);
  const slug = RESERVED.has(wanted) ? `${wanted}-1` : wanted;

  try {
    const before = id ? await prisma.job.findUnique({ where: { id }, select: { slug: true } }) : null;
    if (id && !before) return { ok: false, message: "Lowongan tidak ditemukan." };
    const job = id
      ? await prisma.job.update({ where: { id }, data: { ...data, type, slug } })
      : await prisma.job.create({ data: { ...data, type, slug } });
    refreshPublic(before?.slug);
    refreshPublic(job.slug);
    return { ok: true, message: id ? "Lowongan disimpan." : "Lowongan dibuat.", id: job.id };
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      return { ok: false, message: `Alamat /careers/${slug} sudah dipakai lowongan lain. Ubah alamatnya.` };
    }
    console.error("[careers] job save failed", err);
    return { ok: false, message: "Gagal menyimpan. Coba lagi sebentar lagi." };
  }
}

export async function setJobOpen(id: string, isOpen: boolean) {
  await assertAdmin();
  const job = await prisma.job.update({ where: { id }, data: { isOpen }, select: { slug: true } });
  refreshPublic(job.slug);
}

/** Applications stay (with the job title) when a job is deleted. */
export async function deleteJob(id: string) {
  await assertAdmin();
  const job = await prisma.job.delete({ where: { id }, select: { slug: true } }).catch(() => null);
  refreshPublic(job?.slug);
}

// ----- Applications --------------------------------------------------------------------

const refreshApps = () => {
  revalidatePath("/admin/careers");
  revalidatePath("/admin/careers/applications");
  revalidatePath("/admin", "layout"); // sidebar count
};

export async function setJobApplicationStatus(id: string, status: string) {
  await assertAdmin();
  if (!isApplicationStatus(status)) return;
  await prisma.jobApplication.update({ where: { id }, data: { status } });
  refreshApps();
}

export async function saveJobApplicationNote(id: string, _prev: NoteState, form: FormData): Promise<NoteState> {
  await assertAdmin();
  const note = String(form.get("note") ?? "").trim().slice(0, LIMITS.note);
  try {
    await prisma.jobApplication.update({ where: { id }, data: { note } });
  } catch (err) {
    console.error("[careers] note save failed", err);
    return { ok: false, message: "Catatan gagal disimpan." };
  }
  revalidatePath("/admin/careers/applications");
  return { ok: true, message: "Tersimpan", at: Date.now() };
}

export async function deleteJobApplication(id: string) {
  await assertAdmin();
  const app = await prisma.jobApplication.delete({ where: { id }, select: { cvKey: true } }).catch(() => null);
  if (app?.cvKey) await deletePrivateFile(app.cvKey);
  refreshApps();
}
