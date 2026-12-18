"use client";

import { useState } from "react";
import { Download, Eye, EyeOff, FileText } from "lucide-react";

/** "Lihat CV" toggles an inline PDF preview served by the admin-only CV route. */
export function CvPreview({ id }: { id: string }) {
  const [open, setOpen] = useState(false);
  const src = `/admin/careers/applications/${id}/cv`;
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls={`cv-${id}`}
        className="inline-flex h-9 items-center gap-2 rounded-full bg-brand px-4 text-[13px] text-paper transition-colors hover:bg-brand-ink"
      >
        {open ? <EyeOff className="h-4 w-4" aria-hidden /> : <Eye className="h-4 w-4" aria-hidden />}
        {open ? "Tutup CV" : "Lihat CV"}
      </button>
      <a
        href={`${src}?download=1`}
        className="inline-flex h-9 items-center gap-2 rounded-full border border-line px-4 text-[13px] text-ink transition-colors hover:border-ink/40"
      >
        <Download className="h-4 w-4" aria-hidden />
        Unduh PDF
      </a>
      {open && (
        <div id={`cv-${id}`} className="basis-full pt-2">
          <div className="overflow-hidden rounded-xl border border-line bg-bone">
            <iframe src={src} title="CV pelamar" className="block h-[70vh] min-h-[480px] w-full" />
          </div>
          <a href={src} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1.5 text-[12px] text-ink-soft hover:text-ink">
            <FileText className="h-3.5 w-3.5" aria-hidden />
            Buka di tab baru (kalau pratinjau tidak tampil di HP)
          </a>
        </div>
      )}
    </>
  );
}
