"use client";

import Link from "next/link";
import { useEffect, useState, useTransition } from "react";
import { useFormState, useFormStatus } from "react-dom";
import { useRouter } from "next/navigation";
import { ArrowUpRight, Trash2 } from "lucide-react";
import type { JobType } from "@prisma/client";
import { deleteJob, saveJob, type JobSaveState } from "@/app/(admin)/admin/careers/actions";
import { inputCls, areaCls } from "@/components/admin/content-fields";
import { RichTextEditor } from "@/components/admin/rich-text-editor";
import { JOB_LIMITS, JOB_TYPES, JOB_TYPE_LABEL, jobSlug } from "@/lib/careers";
import { parseRich } from "@/lib/rich-text";
import { cn } from "@/lib/utils";

export type JobDraft = {
  id: string | null;
  slug: string;
  titleId: string;
  department: string;
  location: string;
  type: JobType;
  summaryId: string;
  descriptionId: string;
  isOpen: boolean;
  sortOrder: number;
};

const DESCRIPTION_HINT =
  "Pakai Subjudul untuk bagian seperti \"Tugasmu\" atau \"Yang kami cari\", lalu daftar poin di bawahnya. Teks yang ditempel masuk tanpa format.";

export function JobEditor({ initial }: { initial: JobDraft }) {
  const router = useRouter();
  const [state, action] = useFormState<JobSaveState, FormData>(saveJob, null);
  const [title, setTitle] = useState(initial.titleId);
  const [slug, setSlug] = useState(initial.slug);
  const [slugTouched, setSlugTouched] = useState(!!initial.id);
  const [deleting, startDelete] = useTransition();
  const shownSlug = slugTouched ? slug : jobSlug(title);

  useEffect(() => {
    if (state?.ok) router.replace("/admin/careers");
  }, [state, router]);

  return (
    <form action={action} className="space-y-10">
      {initial.id && <input type="hidden" name="id" value={initial.id} />}

      <Section title="Posisi">
        <div className="grid gap-5 md:grid-cols-2">
          <Field label="Judul" required>
            <input
              name="titleId"
              required
              maxLength={JOB_LIMITS.title}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Admin Gudang & Pengiriman"
              className={inputCls}
            />
          </Field>
          <Field label="Divisi / tim" required>
            <input name="department" required maxLength={JOB_LIMITS.department} defaultValue={initial.department} placeholder="Contoh: Operasional" className={inputCls} />
          </Field>
          <Field label="Lokasi" required>
            <input name="location" required maxLength={JOB_LIMITS.location} defaultValue={initial.location} placeholder="Contoh: Kediri, atau Remote" className={inputCls} />
          </Field>
          <Field label="Jenis" required>
            <select name="type" defaultValue={initial.type} className={inputCls}>
              {JOB_TYPES.map((t) => (
                <option key={t} value={t}>
                  {JOB_TYPE_LABEL[t].id}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Alamat halaman" hint="Dibuat otomatis dari judul; ubah kalau perlu.">
            <div className="flex h-11 items-center border border-line focus-within:border-brand">
              <span className="pl-3 text-sm text-ink-soft">/careers/</span>
              <input
                name="slug"
                value={shownSlug}
                onChange={(e) => {
                  setSlugTouched(true);
                  setSlug(e.target.value);
                }}
                className="h-full min-w-0 flex-1 bg-transparent pr-3 text-sm outline-none"
              />
            </div>
          </Field>
        </div>
      </Section>

      <Section title="Ringkasan" hint="Satu dua kalimat yang tampil di daftar lowongan.">
        <textarea
          name="summaryId"
          rows={3}
          maxLength={JOB_LIMITS.summary}
          defaultValue={initial.summaryId}
          aria-label="Ringkasan"
          className={cn(areaCls, "max-w-3xl")}
        />
      </Section>

      <Section title="Deskripsi" hint={DESCRIPTION_HINT}>
        <div className="max-w-3xl">
          <RichTextEditor
            name="descriptionId"
            label="Deskripsi"
            initial={parseRich(initial.descriptionId)}
            placeholder={"Tulis tentang posisi ini.\nContoh bagian: Tugasmu, Yang kami cari, Yang kamu dapat."}
          />
        </div>
      </Section>

      <Section title="Tampil">
        <div className="flex flex-wrap items-end gap-8">
          <label className="inline-flex cursor-pointer items-center gap-3 text-sm">
            <input type="checkbox" name="isOpen" defaultChecked={initial.isOpen} className="h-4 w-4 accent-brand" />
            Dibuka (tampil di /careers dan menerima lamaran)
          </label>
          <Field label="Urutan" hint="Angka kecil tampil lebih dulu.">
            <input name="sortOrder" type="number" defaultValue={initial.sortOrder} className={cn(inputCls, "w-28")} />
          </Field>
        </div>
      </Section>

      <div className="sticky bottom-0 -mx-4 flex flex-wrap items-center gap-4 border-t border-line bg-paper/95 px-4 py-4 backdrop-blur sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
        <SaveButton isNew={!initial.id} />
        <Link href="/admin/careers" className="text-sm text-ink-soft hover:text-ink">
          Batal
        </Link>
        {state && !state.ok && (
          <span role="alert" className="text-sm text-brand">
            {state.message}
          </span>
        )}
        <span className="ml-auto flex items-center gap-5">
          {initial.id && initial.isOpen && (
            <a href={`/careers/${initial.slug}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-sm text-ink-soft hover:text-ink">
              Lihat halaman
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
            </a>
          )}
          {initial.id && (
            <button
              type="button"
              disabled={deleting}
              onClick={() => {
                if (!window.confirm("Hapus lowongan ini? Lamaran yang sudah masuk tetap tersimpan.")) return;
                startDelete(async () => {
                  await deleteJob(initial.id!);
                  router.replace("/admin/careers");
                });
              }}
              className="inline-flex items-center gap-1.5 text-sm text-ink-soft transition-colors hover:text-brand"
            >
              <Trash2 className="h-4 w-4" aria-hidden />
              Hapus
            </button>
          )}
        </span>
      </div>
    </form>
  );
}

function SaveButton({ isNew }: { isNew: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex h-11 items-center rounded-full bg-brand px-6 text-sm text-paper transition-colors hover:bg-brand-ink disabled:opacity-60"
    >
      {pending ? "Menyimpan…" : isNew ? "Buat lowongan" : "Simpan"}
    </button>
  );
}

function Section({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section className="border-t border-line pt-6">
      <h2 className="font-display text-2xl tracking-tight">{title}</h2>
      {hint && <p className="mt-1 max-w-2xl text-[13px] text-ink-soft">{hint}</p>}
      <div className="mt-5">{children}</div>
    </section>
  );
}

function Field({ label, hint, required, children }: { label: string; hint?: string; required?: boolean; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.18em] text-ink-soft">
        {label}
        {required && <span className="text-brand"> *</span>}
      </span>
      {children}
      {hint && <span className="mt-1.5 block text-[12px] text-ink-soft">{hint}</span>}
    </label>
  );
}
