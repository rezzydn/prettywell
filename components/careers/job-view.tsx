"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { useFormState, useFormStatus } from "react-dom";
import { ArrowLeft, Check, FileText, Link2, UploadCloud, X } from "lucide-react";
import type { JobType } from "@prisma/client";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { RichText } from "@/components/common/rich-text";
import { APPLY_LIMITS, CV_MAX_BYTES, JOB_TYPE_LABEL, OPEN_APPLICATION } from "@/lib/careers";
import { parseRich } from "@/lib/rich-text";
import {
  submitJobApplication,
  type JobApplyField,
  type JobApplyState,
} from "@/app/(shop)/careers/actions";
import { cn } from "@/lib/utils";

export type JobDetail = {
  id: string;
  title: string;
  department: string;
  location: string;
  type: JobType;
  summary: string;
  /** Stored rich-text JSON (or older plain text). */
  description: string;
};

/** One job and its apply form; job = null is the open application. /careers is Indonesian only. */
export function JobView({ job }: { job: JobDetail | null }) {

  return (
    <section className="container-bleed pb-20 pt-8 lg:pb-28 lg:pt-12">
      <Link href="/careers" className="inline-flex min-h-10 items-center gap-1.5 text-sm text-ink-soft transition-colors hover:text-ink">
        <ArrowLeft className="h-4 w-4" aria-hidden />
        Semua lowongan
      </Link>

      <header className="mt-6 max-w-3xl">
        {job ? (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-ink-soft">
            <span>{job.department}</span>
            <span aria-hidden>·</span>
            <span>{job.location}</span>
            <span className="rounded-full bg-brand-tint px-2.5 py-0.5 text-[13px] text-brand">{JOB_TYPE_LABEL[job.type].id}</span>
          </div>
        ) : (
          <div className="eyebrow text-brand">{"Karier"}</div>
        )}
        <h1 className="mt-3 font-display text-4xl tracking-tight md:text-6xl balance">{job ? job.title : OPEN_APPLICATION.id}</h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-ink-muted">
          {job
            ? job.summary
            : "Belum ada posisi yang pas? Kirim lamaranmu. Kami simpan dan hubungi kamu kalau ada kebutuhan yang cocok."}
        </p>
      </header>

      <div className={cn("mt-12 grid grid-cols-12 gap-x-6 gap-y-12", !job && "mt-10")}>
        {job && (
          <article className="col-span-12 lg:col-span-7">
            <RichText blocks={parseRich(job.description)} />
          </article>
        )}

        <div className={cn("col-span-12", job ? "lg:col-span-5 lg:col-start-8" : "lg:col-span-7")}>
          <div id="lamar" className={cn("scroll-mt-28", job && "lg:sticky lg:top-28")}>
            <ApplyForm jobId={job?.id ?? null} />
          </div>
        </div>
      </div>
    </section>
  );
}

function ApplyForm({ jobId }: { jobId: string | null }) {
  const [state, action] = useFormState<JobApplyState, FormData>(submitJobApplication.bind(null, jobId), null);
  const errors = state && !state.ok ? state.errors : {};

  if (state?.ok) {
    return (
      <div role="status" className="rounded-2xl bg-bone/60 p-8">
        <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-brand text-paper">
          <Check className="h-5 w-5" strokeWidth={2} aria-hidden />
        </span>
        <div className="mt-5 font-display text-3xl tracking-tight">
          Lamaranmu sudah kami terima
          {state.name ? `, ${state.name.split(" ")[0]}.` : "."}
        </div>
        <p className="mt-3 leading-relaxed text-ink-muted">
          Kami akan membacanya dan menghubungimu lewat WhatsApp atau email kalau kamu lolos ke tahap berikutnya.
        </p>
        <Link href="/careers" className="mt-6 inline-flex text-sm text-brand link-underline">
          Kembali ke lowongan
        </Link>
      </div>
    );
  }

  const err = (k: JobApplyField) =>
    errors[k] ? { "aria-invalid": true, "aria-describedby": `${k}-error`, className: "border-brand" } : {};

  return (
    <form action={action} noValidate className="rounded-2xl border border-line bg-paper p-6 md:p-8">
      <h2 className="font-display text-2xl tracking-tight">
        {jobId ? "Lamar posisi ini" : "Kirim lamaranmu"}
      </h2>
      <input type="hidden" name="locale" value="id" />
      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Website <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-x-6 gap-y-2 sm:grid-cols-2">
        <Field name="name" label="Nama lengkap" error={errors.name} wide>
          <Input name="name" autoComplete="name" required maxLength={APPLY_LIMITS.name} {...err("name")} />
        </Field>
        <Field name="email" label="Email" error={errors.email}>
          <Input name="email" type="email" autoComplete="email" required maxLength={APPLY_LIMITS.email} {...err("email")} />
        </Field>
        <Field name="phone" label="WhatsApp" error={errors.phone}>
          <Input name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="0812 3456 7890" required {...err("phone")} />
        </Field>
        <Field name="city" label="Kota domisili" error={errors.city} wide>
          <Input name="city" autoComplete="address-level2" required maxLength={APPLY_LIMITS.city} {...err("city")} />
        </Field>
        <div className="pb-2 sm:col-span-2">
          <CvPicker error={errors.cv} />
        </div>
        <Field name="portfolio" label="Portofolio (opsional)" error={errors.portfolio} wide>
          <Input name="portfolio" type="url" inputMode="url" placeholder="https://" {...err("portfolio")} />
        </Field>
        <Field name="message" label="Kenapa kamu tertarik?" error={errors.message} wide>
          <textarea
            name="message"
            required
            rows={5}
            maxLength={APPLY_LIMITS.message}
            {...err("message")}
            className={cn(
              "w-full resize-none border-b bg-transparent py-2 text-sm outline-none transition-colors focus:border-brand",
              errors.message ? "border-brand" : "border-ink/20",
            )}
          />
        </Field>
      </div>

      {state && !state.ok && state.message && (
        <p role="alert" className="mt-4 text-sm text-brand">
          {state.message}
        </p>
      )}
      <div className="mt-6">
        <Submit label="Kirim lamaran" pendingLabel="Mengirim…" />
      </div>
    </form>
  );
}

function Submit({ label, pendingLabel }: { label: string; pendingLabel: string }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" size="lg" disabled={pending} className="w-full sm:w-auto">
      {pending ? pendingLabel : label}
    </Button>
  );
}

function Field({
  name,
  label,
  hint,
  error,
  wide,
  children,
}: {
  name: JobApplyField;
  label: string;
  hint?: string;
  error?: string;
  wide?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className={cn("block pb-2", wide && "sm:col-span-2")}>
      <span className="eyebrow mb-1 block text-ink-soft">{label}</span>
      {children}
      {error ? (
        <span id={`${name}-error`} className="mt-1.5 block text-xs text-brand">
          {error}
        </span>
      ) : (
        hint && <span className="mt-1.5 block text-xs text-ink-soft">{hint}</span>
      )}
    </label>
  );
}

/** PDF drop zone (tap to choose or drag a file in), with a paste-a-link fallback. */
function CvPicker({ error }: { error?: string }) {
  const input = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<{ name: string; size: number } | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [useLink, setUseLink] = useState(false);
  const shown = localError ?? error;

  const accept = (f: File | undefined) => {
    setLocalError(null);
    if (!f) return setFile(null);
    const pdf = f.type === "application/pdf" || f.name.toLowerCase().endsWith(".pdf");
    if (!pdf || f.size > CV_MAX_BYTES) {
      setLocalError(!pdf ? "File harus PDF." : "Ukuran PDF maksimal 5 MB.");
      if (input.current) input.current.value = "";
      return setFile(null);
    }
    setFile({ name: f.name, size: f.size });
  };

  const clear = () => {
    if (input.current) input.current.value = "";
    setFile(null);
    setLocalError(null);
  };

  const mb = (n: number) => (n < 1024 * 1024 ? `${Math.max(1, Math.round(n / 1024))} KB` : `${(n / 1024 / 1024).toFixed(1)} MB`);

  return (
    <div>
      <span className="eyebrow mb-2 block text-ink-soft">CV</span>

      <label
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          const f = e.dataTransfer.files[0];
          if (f && input.current) {
            const dt = new DataTransfer();
            dt.items.add(f);
            input.current.files = dt.files;
          }
          accept(f);
        }}
        className={cn(
          "relative flex cursor-pointer items-center gap-4 rounded-2xl border border-dashed p-5 transition-colors",
          dragging ? "border-brand bg-brand-tint" : shown ? "border-brand bg-paper" : "border-ink/25 bg-bone/40 hover:border-brand/50 hover:bg-brand-tint/50",
          file && "border-solid border-brand/40 bg-brand-tint/60",
        )}
      >
        <input
          ref={input}
          type="file"
          name="cv"
          accept="application/pdf,.pdf"
          onChange={(e) => accept(e.target.files?.[0])}
          aria-describedby={shown ? "cv-error" : "cv-hint"}
          aria-invalid={shown ? true : undefined}
          className="sr-only"
        />
        <span
          className={cn(
            "inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full",
            file ? "bg-brand text-paper" : "bg-paper text-brand ring-1 ring-ink/10",
          )}
          aria-hidden
        >
          {file ? <FileText className="h-5 w-5" /> : <UploadCloud className="h-5 w-5" />}
        </span>
        <span className="min-w-0 flex-1 text-sm">
          {file ? (
            <>
              <span className="block truncate font-medium text-ink">{file.name}</span>
              <span className="block text-xs text-ink-soft tabular-nums">
                {mb(file.size)} · {"ketuk untuk ganti"}
              </span>
            </>
          ) : (
            <>
              <span className="block font-medium text-ink">{"Unggah CV dalam PDF"}</span>
              <span id="cv-hint" className="block text-xs text-ink-soft">
                Ketuk untuk memilih, atau seret file ke sini. Maksimal 5 MB.
              </span>
            </>
          )}
        </span>
        {file && (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              clear();
            }}
            aria-label="Hapus file"
            className="relative z-10 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-ink-soft transition-colors hover:bg-paper hover:text-ink"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </label>

      {shown && (
        <span id="cv-error" role="alert" className="mt-1.5 block text-xs text-brand">
          {shown}
        </span>
      )}

      {!file &&
        (useLink ? (
          <div className="mt-4">
            <span className="mb-1 block text-xs text-ink-soft">
              Link Google Drive, Dropbox, atau LinkedIn. Pastikan bisa dibuka siapa saja yang punya link.
            </span>
            <Input name="cvUrl" type="url" inputMode="url" placeholder="https://" autoFocus />
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setUseLink(true)}
            className="mt-3 inline-flex min-h-10 items-center gap-1.5 text-sm text-ink-soft transition-colors hover:text-brand"
          >
            <Link2 className="h-4 w-4" aria-hidden />
            Atau tempel link CV
          </button>
        ))}
    </div>
  );
}
