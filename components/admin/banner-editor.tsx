"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useFormState, useFormStatus } from "react-dom";
import { useRouter } from "next/navigation";
import { saveBanner, type BannerSaveState } from "@/app/(admin)/admin/banners/actions";
import { ImageField } from "@/components/admin/image-field";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type BannerDraft = {
  id: string;
  eyebrowId: string;
  eyebrowEn: string;
  titleId: string;
  titleEn: string;
  bodyId: string;
  bodyEn: string;
  ctaId: string;
  ctaEn: string;
  ctaHref: string;
  image: string; // asset key
  imageUrl: string | null;
  isActive: boolean;
};

const inputCls =
  "h-11 w-full border border-line bg-transparent px-3 text-sm text-ink outline-none focus:border-brand transition-colors";
const areaCls =
  "w-full border border-line bg-transparent px-3 py-2.5 text-sm leading-relaxed text-ink outline-none focus:border-brand transition-colors";

export function BannerEditor({ initial }: { initial: BannerDraft }) {
  const router = useRouter();
  const [state, action] = useFormState<BannerSaveState, FormData>(saveBanner, null);
  const [image, setImage] = useState({ key: initial.image, url: initial.imageUrl });
  const [title, setTitle] = useState(initial.titleId);
  const [eyebrow, setEyebrow] = useState(initial.eyebrowId);
  const [body, setBody] = useState(initial.bodyId);
  const [cta, setCta] = useState(initial.ctaId);
  const errorRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (state?.ok) {
      router.replace("/admin/banners");
      router.refresh();
    } else if (state) errorRef.current?.focus();
  }, [state, router]);

  const err = (f: string) => (state && !state.ok && state.field === f ? state.message : undefined);

  return (
    <form action={action} className="grid grid-cols-1 gap-10 xl:grid-cols-[1fr_420px]">
      <input type="hidden" name="id" value={initial.id} />
      <input type="hidden" name="image" value={image.key} />

      <div className="space-y-6">
        {state && !state.ok && (
          <p ref={errorRef} tabIndex={-1} role="alert" className="bg-brand-soft px-4 py-3 text-sm text-brand-ink outline-none">
            {state.message}
          </p>
        )}

        <Pair label="Label kecil" hint="Mis. Rilis baru, Edisi terbatas">
          <input name="eyebrowId" value={eyebrow} onChange={(e) => setEyebrow(e.target.value)} className={inputCls} aria-label="Label kecil (ID)" />
          <input name="eyebrowEn" defaultValue={initial.eyebrowEn} className={inputCls} aria-label="Label kecil (EN)" />
        </Pair>
        <Pair label="Judul" hint="Enter untuk pindah baris" error={err("titleId")}>
          <textarea name="titleId" rows={3} required value={title} onChange={(e) => setTitle(e.target.value)} className={areaCls} aria-label="Judul (ID)" />
          <textarea name="titleEn" rows={3} defaultValue={initial.titleEn} className={areaCls} aria-label="Judul (EN)" />
        </Pair>
        <Pair label="Isi">
          <textarea name="bodyId" rows={4} value={body} onChange={(e) => setBody(e.target.value)} className={areaCls} aria-label="Isi (ID)" />
          <textarea name="bodyEn" rows={4} defaultValue={initial.bodyEn} className={areaCls} aria-label="Isi (EN)" />
        </Pair>
        <Pair label="Teks tombol" error={err("ctaId")}>
          <input name="ctaId" required value={cta} onChange={(e) => setCta(e.target.value)} className={inputCls} aria-label="Teks tombol (ID)" />
          <input name="ctaEn" defaultValue={initial.ctaEn} className={inputCls} aria-label="Teks tombol (EN)" />
        </Pair>
        <label className="block">
          <span className="mb-1.5 block text-[12px] font-medium text-ink-muted">Tautan tombol</span>
          <input name="ctaHref" required defaultValue={initial.ctaHref} placeholder="/products/nama-produk" className={inputCls + " font-mono text-[13px]"} />
          <span className={cn("mt-1.5 block text-[12px]", err("ctaHref") ? "text-brand" : "text-ink-soft")}>
            {err("ctaHref") ?? "Halaman situs (/products/…) atau alamat lengkap https://…"}
          </span>
        </label>
        <label className="flex min-h-11 cursor-pointer items-center gap-3">
          <input type="checkbox" name="isActive" defaultChecked={initial.isActive} className="h-4 w-4 accent-[var(--brand)]" />
          <span className="text-sm">Aktif</span>
          <span className="text-[12px] text-ink-soft">Banner aktif teratas tampil di beranda</span>
        </label>
        <p className="text-[12px] text-ink-soft">Kolom EN yang kosong memakai teks ID.</p>
      </div>

      <div className="space-y-6">
        <div>
          <span className="mb-1.5 block text-[12px] font-medium text-ink-muted">Gambar</span>
          <ImageField folder="banners" url={image.url} aspect="aspect-square" onChange={(key, url) => setImage({ key, url })} />
          {err("image") && <p className="mt-2 text-sm text-brand">{err("image")}</p>}
        </div>

        {/* Live preview in the homepage's colours */}
        <div aria-hidden className="bg-brand p-6 text-paper">
          <div className="text-[10px] uppercase tracking-[0.18em] text-paper/70">{eyebrow || "Label"}</div>
          <div className="mt-3 whitespace-pre-line font-display text-3xl leading-[0.95] tracking-tight">{title || "Judul banner"}</div>
          {body && <p className="mt-4 line-clamp-3 text-sm text-paper/80">{body}</p>}
          <span className="mt-5 inline-flex bg-peach px-5 py-3 text-[13px] font-medium text-ink">{cta || "Tombol"}</span>
          <div className="mt-2 text-[11px] text-paper/60">Pratinjau</div>
        </div>

        <div className="flex items-center justify-end gap-3">
          <Link href="/admin/banners" className="inline-flex h-11 items-center px-4 text-sm text-ink-soft hover:text-ink">
            Batal
          </Link>
          <Submit isNew={!initial.id} />
        </div>
      </div>
    </form>
  );
}

function Pair({
  label,
  hint,
  error,
  children,
}: {
  label: string;
  hint?: string;
  error?: string;
  children: [React.ReactNode, React.ReactNode];
}) {
  return (
    <div>
      <span className="mb-1.5 block text-[12px] font-medium text-ink-muted">{label}</span>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <div className="relative [&>input]:pr-11 [&>textarea]:pr-11">
          <Lang>ID</Lang>
          {children[0]}
        </div>
        <div className="relative [&>input]:pr-11 [&>textarea]:pr-11">
          <Lang>EN</Lang>
          {children[1]}
        </div>
      </div>
      {(error || hint) && (
        <span className={cn("mt-1.5 block text-[12px]", error ? "text-brand" : "text-ink-soft")}>{error ?? hint}</span>
      )}
    </div>
  );
}

function Lang({ children }: { children: React.ReactNode }) {
  return (
    <span className="pointer-events-none absolute right-2 top-2 bg-bone px-1.5 py-0.5 text-[10px] font-medium tracking-wider text-ink-soft">
      {children}
    </span>
  );
}

function Submit({ isNew }: { isNew: boolean }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" size="md" variant="primary" disabled={pending}>
      {pending ? "Menyimpan…" : isNew ? "Buat banner" : "Simpan"}
    </Button>
  );
}
