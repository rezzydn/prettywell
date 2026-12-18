"use server";

import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { APPLY_LIMITS, CV_MAX_BYTES, OPEN_APPLICATION, isEmail, safeUrl } from "@/lib/careers";
import { deletePrivateFile, putPrivateFile } from "@/lib/storage";
import { normalizePhone } from "@/lib/seller-applications";

export type JobApplyField = "name" | "email" | "phone" | "city" | "cv" | "portfolio" | "message";
export type JobApplyState =
  | { ok: true; name: string }
  | { ok: false; errors: Partial<Record<JobApplyField, string>>; message?: string }
  | null;

const text = (form: FormData, key: string) => String(form.get(key) ?? "").trim();

/** Bound to a job id in the form (null = open application): submitJobApplication.bind(null, jobId). */
export async function submitJobApplication(
  jobId: string | null,
  _prev: JobApplyState,
  form: FormData,
): Promise<JobApplyState> {
  const en = form.get("locale") === "en";
  const say = (id: string, english: string) => (en ? english : id);

  // Honeypot: hidden from people, filled by bots. Pretend it worked.
  if (text(form, "website")) return { ok: true, name: "" };

  const name = text(form, "name");
  const email = text(form, "email").toLowerCase();
  const phone = normalizePhone(text(form, "phone"));
  const city = text(form, "city");
  const cvUrl = safeUrl(text(form, "cvUrl"));
  const file = form.get("cv");
  const pdf = file instanceof File && file.size > 0 ? file : null;
  const portfolio = safeUrl(text(form, "portfolio"));
  const message = text(form, "message");

  const errors: Partial<Record<JobApplyField, string>> = {};
  if (name.length < 2 || name.length > APPLY_LIMITS.name) errors.name = say("Isi nama lengkapmu.", "Enter your full name.");
  if (!isEmail(email)) errors.email = say("Email belum valid.", "Enter a valid email.");
  if (!phone) errors.phone = say("Nomor WhatsApp belum valid, contoh 0812 3456 7890.", "Enter a valid WhatsApp number, e.g. 0812 3456 7890.");
  if (city.length < 2 || city.length > APPLY_LIMITS.city) errors.city = say("Isi kota domisilimu.", "Enter the city you live in.");
  let pdfBytes: Uint8Array | null = null;
  if (pdf) {
    pdfBytes = new Uint8Array(await pdf.arrayBuffer());
    // Check the bytes, not the name: a real PDF starts with "%PDF-".
    const isPdf = pdfBytes.length >= 5 && String.fromCharCode(...pdfBytes.slice(0, 5)) === "%PDF-";
    if (pdf.size > CV_MAX_BYTES) errors.cv = say("Ukuran PDF maksimal 5 MB.", "The PDF can be 5 MB at most.");
    else if (!isPdf) errors.cv = say("File harus PDF.", "The file has to be a PDF.");
  } else if (cvUrl === null) {
    errors.cv = say("Tautan CV belum valid. Tempel link lengkap, misalnya dari Google Drive.", "That CV link isn't valid. Paste the full link, e.g. from Google Drive.");
  } else if (!cvUrl) {
    errors.cv = say("Unggah CV dalam PDF, atau tempel link CV-mu.", "Upload your CV as a PDF, or paste a link to it.");
  }
  if (portfolio === null) errors.portfolio = say("Tautan portofolio belum valid.", "That portfolio link isn't valid.");
  if (message.length < 20) errors.message = say("Ceritakan sedikit lagi, minimal 20 karakter.", "Tell us a little more, at least 20 characters.");
  else if (message.length > APPLY_LIMITS.message) errors.message = say(`Maksimal ${APPLY_LIMITS.message} karakter.`, `${APPLY_LIMITS.message} characters max.`);
  if (Object.keys(errors).length || !phone || portfolio === null) return { ok: false, errors };

  const unavailable = say(
    "Lowongan ini sudah ditutup. Kamu masih bisa kirim lamaran umum dari halaman Karier.",
    "This position has closed. You can still send an open application from the Careers page.",
  );

  try {
    let jobTitle: string = OPEN_APPLICATION.id;
    if (jobId) {
      const job = await prisma.job.findUnique({ where: { id: jobId }, select: { isOpen: true, titleId: true } });
      if (!job?.isOpen) return { ok: false, errors: {}, message: unavailable };
      jobTitle = job.titleId;
    }

    const since = new Date(Date.now() - 10 * 60_000);
    // Resending the same application within 10 minutes counts once.
    const recent = await prisma.jobApplication.findFirst({ where: { email, jobId, createdAt: { gte: since } }, select: { id: true } });
    if (recent) return { ok: true, name };
    if ((await prisma.jobApplication.count({ where: { createdAt: { gte: since } } })) >= 50) {
      return { ok: false, errors: {}, message: say("Sedang ramai. Coba lagi beberapa menit lagi.", "We're busy right now. Please try again in a few minutes.") };
    }

    // Upload the PDF only once everything else passed; undo it if saving the row fails.
    let cvKey: string | null = null;
    if (pdfBytes) {
      cvKey = `cv/${new Date().toISOString().slice(0, 7)}/${randomBytes(16).toString("hex")}.pdf`;
      await putPrivateFile(cvKey, pdfBytes, "application/pdf");
    }
    try {
      await prisma.jobApplication.create({
        data: {
          jobId, jobTitle, name, email, phone, city, portfolio, message,
          cvUrl: pdfBytes ? "" : cvUrl ?? "",
          cvKey,
          locale: en ? "en" : "id",
        },
      });
    } catch (err) {
      if (cvKey) await deletePrivateFile(cvKey);
      throw err;
    }
  } catch (err) {
    console.error("[careers] application save failed", err);
    return {
      ok: false,
      errors: {},
      message: say("Lamaran belum terkirim. Coba lagi sebentar lagi.", "Your application didn't go through. Please try again shortly."),
    };
  }

  revalidatePath("/admin/careers");
  revalidatePath("/admin/careers/applications");
  return { ok: true, name };
}
