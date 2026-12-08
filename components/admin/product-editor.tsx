"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useFormState, useFormStatus } from "react-dom";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, ImagePlus, Loader2, X } from "lucide-react";
import {
  saveProduct,
  uploadProductImage,
  type ProductSaveState,
} from "@/app/(admin)/admin/products/actions";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type ProductDraft = {
  id: string; // "" for a new product
  name: string;
  slug: string;
  category: string;
  price: number | null;
  comparePrice: number | null;
  size: string;
  badge: "" | "new" | "best" | "limited";
  bundle: boolean;
  concerns: string[];
  shortDescId: string;
  shortDescEn: string;
  descriptionId: string;
  descriptionEn: string;
  howtoId: string;
  howtoEn: string;
  ingredients: string;
  images: { key: string; url: string }[];
  stock: number | null;
  isPublished: boolean;
  sortOrder: number;
};

type Option = { slug: string; name: string };

const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

export function ProductEditor({
  initial,
  categories,
  concerns,
}: {
  initial: ProductDraft;
  categories: Option[];
  concerns: Option[];
}) {
  const isNew = !initial.id;
  const router = useRouter();
  const [state, action] = useFormState<ProductSaveState, FormData>(saveProduct, null);
  const [name, setName] = useState(initial.name);
  const [slug, setSlug] = useState(initial.slug);
  const [slugTouched, setSlugTouched] = useState(!isNew);
  const [images, setImages] = useState(initial.images);
  const [uploading, setUploading] = useState(0);
  const [uploadError, setUploadError] = useState("");
  const [tracked, setTracked] = useState(initial.stock !== null);
  const fileRef = useRef<HTMLInputElement>(null);
  const errorRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (state?.ok) {
      router.replace("/admin/products");
      router.refresh();
    } else if (state) {
      errorRef.current?.focus();
    }
  }, [state, router]);

  async function upload(files: FileList | null) {
    if (!files?.length) return;
    setUploadError("");
    const list = Array.from(files);
    setUploading((n) => n + list.length);
    for (const file of list) {
      const fd = new FormData();
      fd.append("file", file);
      try {
        const res = await uploadProductImage(fd);
        if (res.ok) setImages((prev) => [...prev, { key: res.key, url: res.url }]);
        else setUploadError(`${file.name}: ${res.message}`);
      } catch {
        setUploadError(`${file.name}: upload gagal (maks. 5 MB).`);
      } finally {
        setUploading((n) => n - 1);
      }
    }
    if (fileRef.current) fileRef.current.value = "";
  }

  function move(i: number, dir: -1 | 1) {
    setImages((prev) => {
      const next = [...prev];
      const j = i + dir;
      if (j < 0 || j >= next.length) return prev;
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });
  }

  const err = (field: string) => (state && !state.ok && state.field === field ? state.message : undefined);

  return (
    <form action={action} className="space-y-8">
      <input type="hidden" name="originalId" value={initial.id} />
      <input type="hidden" name="images" value={JSON.stringify(images.map((i) => i.key))} />

      {state && !state.ok && (
        <p
          ref={errorRef}
          tabIndex={-1}
          role="alert"
          className="bg-brand-soft text-brand-ink px-4 py-3 text-sm outline-none"
        >
          {state.message}
        </p>
      )}

      <Section title="Dasar">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5">
          <Field label="Nama produk" error={err("name")}>
            <input
              name="name"
              required
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (!slugTouched) setSlug(slugify(e.target.value));
              }}
              className={inputCls}
            />
          </Field>
          <Field label="Slug (URL)" hint={`/products/${slug || "…"}`} error={err("slug")}>
            <input
              name="slug"
              required
              value={slug}
              onChange={(e) => {
                setSlugTouched(true);
                setSlug(e.target.value.toLowerCase());
              }}
              className={inputCls + " font-mono text-[13px]"}
            />
          </Field>
          <Field label="Kategori" error={err("category")}>
            <select name="category" required defaultValue={initial.category} className={inputCls}>
              <option value="" disabled>
                Pilih kategori
              </option>
              {categories.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Ukuran" hint="Mis. 30 ml, 100 g">
            <input name="size" defaultValue={initial.size} className={inputCls} />
          </Field>
        </div>
      </Section>

      <Section title="Harga & stok">
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-x-6 gap-y-5">
          <Field label="Harga jual (Rp)" error={err("price")}>
            <input
              name="price"
              required
              inputMode="numeric"
              defaultValue={initial.price ?? ""}
              className={inputCls + " tabular-nums"}
            />
          </Field>
          <Field label="Harga coret (Rp)" hint="Kosongkan jika tidak diskon" error={err("comparePrice")}>
            <input
              name="comparePrice"
              inputMode="numeric"
              defaultValue={initial.comparePrice ?? ""}
              className={inputCls + " tabular-nums"}
            />
          </Field>
          <Field label="Stok" hint={tracked ? "Berkurang otomatis saat pesanan dibuat" : "Tidak dilacak, selalu bisa dibeli"}>
            <div className="flex gap-2">
              <input
                name="stock"
                inputMode="numeric"
                disabled={!tracked}
                defaultValue={initial.stock ?? ""}
                aria-label="Jumlah stok"
                className={cn(inputCls, "tabular-nums disabled:bg-bone disabled:text-ink-soft")}
              />
              <label className="inline-flex h-11 shrink-0 items-center gap-2 border border-line px-3 text-sm cursor-pointer hover:bg-bone">
                <input
                  type="checkbox"
                  checked={tracked}
                  onChange={(e) => setTracked(e.target.checked)}
                  className="accent-[var(--brand)]"
                />
                Lacak
              </label>
            </div>
          </Field>
          <Field label="Urutan tampil" hint="Angka kecil tampil lebih dulu">
            <input
              name="sortOrder"
              inputMode="numeric"
              defaultValue={initial.sortOrder}
              className={inputCls + " tabular-nums"}
            />
          </Field>
        </div>
      </Section>

      <Section title="Foto" description="Foto pertama jadi sampul. JPG, PNG, WebP, atau AVIF, maks. 5 MB.">
        {err("images") && <p className="mb-3 text-sm text-brand">{err("images")}</p>}
        <ul className="grid grid-cols-2 sm:grid-cols-3 2xl:grid-cols-4 gap-4">
          {images.map((img, i) => (
            <li key={img.key} className="group relative">
              <div className="aspect-square overflow-hidden bg-bone">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img.url} alt={`Foto ${i + 1}`} className="h-full w-full object-cover" />
              </div>
              {i === 0 && (
                <span className="absolute left-2 top-2 bg-ink px-2 py-0.5 text-[10px] uppercase tracking-[0.16em] text-paper">
                  Sampul
                </span>
              )}
              <div className="mt-2 flex items-center gap-1">
                <IconBtn label="Geser ke kiri" disabled={i === 0} onClick={() => move(i, -1)}>
                  <ArrowUp className="h-3.5 w-3.5 -rotate-90" />
                </IconBtn>
                <IconBtn label="Geser ke kanan" disabled={i === images.length - 1} onClick={() => move(i, 1)}>
                  <ArrowDown className="h-3.5 w-3.5 -rotate-90" />
                </IconBtn>
                <IconBtn
                  label="Hapus foto"
                  className="ml-auto hover:text-brand"
                  onClick={() => setImages((prev) => prev.filter((_, j) => j !== i))}
                >
                  <X className="h-3.5 w-3.5" />
                </IconBtn>
              </div>
            </li>
          ))}
          <li>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={uploading > 0}
              className="flex aspect-square w-full flex-col items-center justify-center gap-2 border border-dashed border-ink-soft/40 text-sm text-ink-soft transition-colors hover:border-brand hover:text-brand disabled:opacity-60"
            >
              {uploading > 0 ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  Mengunggah…
                </>
              ) : (
                <>
                  <ImagePlus className="h-5 w-5" />
                  Tambah foto
                </>
              )}
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              multiple
              className="sr-only"
              tabIndex={-1}
              onChange={(e) => upload(e.target.files)}
            />
          </li>
        </ul>
        {uploadError && (
          <p role="alert" className="mt-3 text-sm text-brand">
            {uploadError}
          </p>
        )}
      </Section>

      <Section title="Masalah kulit" description="Dipakai untuk filter katalog dan rekomendasi di beranda.">
        <div className="flex flex-wrap gap-2">
          {concerns.map((c) => (
            <label key={c.slug} className="cursor-pointer">
              <input
                type="checkbox"
                name="concerns"
                value={c.slug}
                defaultChecked={initial.concerns.includes(c.slug)}
                className="peer sr-only"
              />
              <span className="inline-flex h-11 items-center border border-line px-4 text-sm transition-colors hover:bg-bone peer-checked:border-ink peer-checked:bg-ink peer-checked:text-paper peer-focus-visible:ring-2 peer-focus-visible:ring-brand">
                {c.name}
              </span>
            </label>
          ))}
        </div>
      </Section>

      <Section title="Deskripsi">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-6 gap-y-5">
          <Field label="Ringkasan (ID)">
            <input name="shortDescId" defaultValue={initial.shortDescId} className={inputCls} />
          </Field>
          <Field label="Summary (EN)">
            <input name="shortDescEn" defaultValue={initial.shortDescEn} className={inputCls} />
          </Field>
          <Field label="Deskripsi (ID)">
            <textarea name="descriptionId" rows={5} defaultValue={initial.descriptionId} className={areaCls} />
          </Field>
          <Field label="Description (EN)">
            <textarea name="descriptionEn" rows={5} defaultValue={initial.descriptionEn} className={areaCls} />
          </Field>
          <Field label="Cara pakai (ID)">
            <textarea name="howtoId" rows={3} defaultValue={initial.howtoId} className={areaCls} />
          </Field>
          <Field label="How to use (EN)">
            <textarea name="howtoEn" rows={3} defaultValue={initial.howtoEn} className={areaCls} />
          </Field>
          <Field label="Komposisi" className="lg:col-span-2">
            <textarea name="ingredients" rows={3} defaultValue={initial.ingredients} className={areaCls} />
          </Field>
        </div>
      </Section>

      <Section title="Tampilan">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-x-6 gap-y-5">
          <Field label="Label">
            <select name="badge" defaultValue={initial.badge} className={inputCls}>
              <option value="">Tanpa label</option>
              <option value="new">Baru</option>
              <option value="best">Terlaris</option>
              <option value="limited">Terbatas</option>
            </select>
          </Field>
          <Toggle name="bundle" label="Paket bundling" hint="Tampil di bagian paket beranda" defaultChecked={initial.bundle} />
          <Toggle
            name="isPublished"
            label="Tayang di toko"
            hint="Matikan untuk menyimpan sebagai draft"
            defaultChecked={initial.isPublished}
          />
        </div>
      </Section>

      <div className="sticky bottom-0 -mx-5 lg:-mx-7 flex items-center justify-end gap-3 border-t border-line bg-paper/95 px-5 lg:px-7 py-4 backdrop-blur-sm">
        <Link href="/admin/products" className="inline-flex h-11 items-center px-4 text-sm text-ink-soft hover:text-ink">
          Batal
        </Link>
        <SubmitButton disabled={uploading > 0} isNew={isNew} />
      </div>
    </form>
  );
}

const inputCls =
  "h-11 w-full border border-line bg-transparent px-3 text-sm text-ink outline-none focus:border-brand transition-colors";
const areaCls =
  "w-full border border-line bg-transparent px-3 py-2.5 text-sm leading-relaxed text-ink outline-none focus:border-brand transition-colors";

function Section({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="grid grid-cols-1 gap-5 border-t border-line pt-6 lg:grid-cols-[220px_1fr] lg:gap-10">
      <div>
        <h2 className="font-display text-xl tracking-tight">{title}</h2>
        {description && <p className="mt-1.5 text-[13px] leading-relaxed text-ink-soft">{description}</p>}
      </div>
      <div>{children}</div>
    </section>
  );
}

function Field({
  label,
  hint,
  error,
  className,
  children,
}: {
  label: string;
  hint?: string;
  error?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <label className={cn("block", className)}>
      <span className="mb-1.5 block text-[12px] font-medium text-ink-muted">{label}</span>
      {children}
      {error ? (
        <span className="mt-1.5 block text-[12px] text-brand">{error}</span>
      ) : hint ? (
        <span className="mt-1.5 block text-[12px] text-ink-soft">{hint}</span>
      ) : null}
    </label>
  );
}

function Toggle({
  name,
  label,
  hint,
  defaultChecked,
}: {
  name: string;
  label: string;
  hint: string;
  defaultChecked: boolean;
}) {
  return (
    <label className="flex min-h-11 cursor-pointer items-start gap-3 pt-6">
      <input type="checkbox" name={name} defaultChecked={defaultChecked} className="mt-0.5 h-4 w-4 accent-[var(--brand)]" />
      <span>
        <span className="block text-sm text-ink">{label}</span>
        <span className="block text-[12px] text-ink-soft">{hint}</span>
      </span>
    </label>
  );
}

function IconBtn({
  label,
  className,
  children,
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cn(
        "inline-flex h-9 w-9 items-center justify-center text-ink-soft transition-colors hover:bg-bone hover:text-ink disabled:opacity-30 disabled:hover:bg-transparent",
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
}

function SubmitButton({ disabled, isNew }: { disabled: boolean; isNew: boolean }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" size="md" variant="primary" disabled={pending || disabled}>
      {pending ? "Menyimpan…" : isNew ? "Buat produk" : "Simpan perubahan"}
    </Button>
  );
}
