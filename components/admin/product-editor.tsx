"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useFormState, useFormStatus } from "react-dom";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, ImagePlus, Loader2, Plus, X } from "lucide-react";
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
  optionNameId: string;
  optionNameEn: string;
  variants: VariantDraft[];
};

export type VariantDraft = {
  id: string; // "" until saved
  name: string;
  image: { key: string; url: string } | null;
  price: number | null;
  comparePrice: number | null;
  stock: number | null;
  isActive: boolean;
};

/** Editor row: a variant plus a stable React key for unsaved rows. */
type VariantRow = VariantDraft & { uid: string };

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
  const [variants, setVariants] = useState<VariantRow[]>(() =>
    initial.variants.map((v, i) => ({ ...v, uid: v.id || `new-${i}` })),
  );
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
      <input
        type="hidden"
        name="variants"
        value={JSON.stringify(
          variants.map(({ id, name, image, price, comparePrice, stock, isActive }) => ({
            id,
            name,
            image: image?.key ?? null,
            price,
            comparePrice,
            stock,
            isActive,
          })),
        )}
      />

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
          <Field
            label="Stok"
            hint={
              variants.length > 0
                ? "Produk ini punya varian: stok diatur per varian di bawah."
                : tracked
                  ? "Berkurang otomatis saat pesanan dibuat"
                  : "Tidak dilacak, selalu bisa dibeli"
            }
          >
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

      <Section
        title="Varian"
        description="Mis. warna atau tipe. Jika ada varian, pembeli wajib memilih salah satu. Harga dan foto kosong mengikuti produk; stok kosong berarti tidak dilacak."
      >
        <VariantFields
          rows={variants}
          setRows={setVariants}
          optionNameId={initial.optionNameId}
          optionNameEn={initial.optionNameEn}
          error={err("variants")}
          onUploading={(d) => setUploading((n) => n + d)}
        />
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

const digits = (v: string) => {
  const d = v.replace(/[^\d]/g, "");
  return d ? Number(d) : null;
};

function VariantFields({
  rows,
  setRows,
  optionNameId,
  optionNameEn,
  error,
  onUploading,
}: {
  rows: VariantRow[];
  setRows: React.Dispatch<React.SetStateAction<VariantRow[]>>;
  optionNameId: string;
  optionNameEn: string;
  error?: string;
  onUploading: (delta: number) => void;
}) {
  const [uploadingUid, setUploadingUid] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState("");
  const nextUid = useRef(0);
  const listRef = useRef<HTMLUListElement>(null);

  const patch = (uid: string, p: Partial<VariantRow>) =>
    setRows((prev) => prev.map((r) => (r.uid === uid ? { ...r, ...p } : r)));
  const move = (i: number, dir: -1 | 1) =>
    setRows((prev) => {
      const j = i + dir;
      if (j < 0 || j >= prev.length) return prev;
      const next = [...prev];
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });
  const addRow = () => {
    setRows((prev) => [
      ...prev,
      {
        uid: `add-${nextUid.current++}`,
        id: "",
        name: "",
        image: null,
        price: null,
        comparePrice: null,
        stock: null,
        isActive: true,
      },
    ]);
    // Focus the new row's name field once it renders.
    requestAnimationFrame(() =>
      listRef.current?.querySelector<HTMLInputElement>("li:last-child input[data-name]")?.focus(),
    );
  };

  async function uploadFor(uid: string, file: File | undefined) {
    if (!file) return;
    setUploadError("");
    setUploadingUid(uid);
    onUploading(1);
    const fd = new FormData();
    fd.append("file", file);
    try {
      const res = await uploadProductImage(fd);
      if (res.ok) patch(uid, { image: { key: res.key, url: res.url } });
      else setUploadError(`${file.name}: ${res.message}`);
    } catch {
      setUploadError(`${file.name}: upload gagal (maks. 5 MB).`);
    } finally {
      setUploadingUid(null);
      onUploading(-1);
    }
  }

  return (
    <div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-5">
        <Field label="Nama pilihan (ID)" hint="Mis. Warna, Tipe, Ukuran">
          <input name="optionNameId" defaultValue={optionNameId} maxLength={30} className={inputCls} />
        </Field>
        <Field label="Option name (EN)" hint="E.g. Shade, Type, Size">
          <input name="optionNameEn" defaultValue={optionNameEn} maxLength={30} className={inputCls} />
        </Field>
      </div>

      {error && (
        <p role="alert" className="mt-4 text-sm text-brand">
          {error}
        </p>
      )}

      {rows.length > 0 && (
        <ul ref={listRef} className="mt-6 divide-y divide-line border-y border-line">
          {rows.map((r, i) => (
            <li
              key={r.uid}
              className={cn(
                "grid grid-cols-[64px_minmax(0,1fr)] gap-x-4 gap-y-3 py-4 xl:grid-cols-[64px_minmax(0,1.4fr)_repeat(3,minmax(0,1fr))_auto] xl:items-end",
                !r.isActive && "opacity-60",
              )}
            >
              <div className="row-span-2 xl:row-span-1">
                <label
                  className={cn(
                    "relative flex h-16 w-16 cursor-pointer items-center justify-center overflow-hidden border bg-bone text-ink-soft transition-colors hover:border-brand hover:text-brand focus-within:ring-2 focus-within:ring-brand",
                    r.image ? "border-line" : "border-dashed border-ink-soft/40",
                  )}
                  title={r.image ? "Ganti foto" : "Tambah foto"}
                >
                  {uploadingUid === r.uid ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : r.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={r.image.url} alt="" className="h-full w-full object-contain" />
                  ) : (
                    <ImagePlus className="h-4 w-4" />
                  )}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif"
                    className="sr-only"
                    aria-label={`${r.image ? "Ganti" : "Tambah"} foto varian ${r.name || i + 1}`}
                    disabled={uploadingUid !== null}
                    onChange={(e) => {
                      uploadFor(r.uid, e.target.files?.[0]);
                      e.target.value = "";
                    }}
                  />
                </label>
                {r.image && (
                  <button
                    type="button"
                    onClick={() => patch(r.uid, { image: null })}
                    className="tap mt-1 block text-[11px] text-ink-soft hover:text-brand"
                  >
                    Hapus foto
                  </button>
                )}
              </div>

              <Field label="Nama varian">
                <input
                  data-name
                  value={r.name}
                  maxLength={60}
                  placeholder="Mis. 01 Science"
                  onChange={(e) => patch(r.uid, { name: e.target.value })}
                  className={inputCls}
                />
              </Field>

              <div className="col-start-2 grid grid-cols-3 gap-3 xl:contents">
                <Field label="Harga (Rp)">
                  <input
                    inputMode="numeric"
                    value={r.price ?? ""}
                    placeholder="Ikut produk"
                    onChange={(e) => patch(r.uid, { price: digits(e.target.value) })}
                    className={inputCls + " tabular-nums placeholder:text-ink-soft/70"}
                  />
                </Field>
                <Field label="Harga coret">
                  <input
                    inputMode="numeric"
                    value={r.comparePrice ?? ""}
                    placeholder="—"
                    onChange={(e) => patch(r.uid, { comparePrice: digits(e.target.value) })}
                    className={inputCls + " tabular-nums placeholder:text-ink-soft/70"}
                  />
                </Field>
                <Field label="Stok">
                  <input
                    inputMode="numeric"
                    value={r.stock ?? ""}
                    placeholder="Tak dilacak"
                    onChange={(e) => patch(r.uid, { stock: digits(e.target.value) })}
                    className={inputCls + " tabular-nums placeholder:text-ink-soft/70"}
                  />
                </Field>
              </div>

              <div className="col-start-2 flex items-center gap-1 xl:col-start-auto xl:pb-1">
                <label className="mr-2 inline-flex h-9 cursor-pointer items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={r.isActive}
                    onChange={(e) => patch(r.uid, { isActive: e.target.checked })}
                    className="h-4 w-4 accent-[var(--brand)]"
                  />
                  Aktif
                </label>
                <IconBtn label="Naikkan" disabled={i === 0} onClick={() => move(i, -1)}>
                  <ArrowUp className="h-3.5 w-3.5" />
                </IconBtn>
                <IconBtn label="Turunkan" disabled={i === rows.length - 1} onClick={() => move(i, 1)}>
                  <ArrowDown className="h-3.5 w-3.5" />
                </IconBtn>
                <IconBtn
                  label={`Hapus varian ${r.name || i + 1}`}
                  className="hover:text-brand"
                  onClick={() => setRows((prev) => prev.filter((x) => x.uid !== r.uid))}
                >
                  <X className="h-3.5 w-3.5" />
                </IconBtn>
              </div>
            </li>
          ))}
        </ul>
      )}

      {uploadError && (
        <p role="alert" className="mt-3 text-sm text-brand">
          {uploadError}
        </p>
      )}

      <button
        type="button"
        onClick={addRow}
        className="mt-4 inline-flex h-11 items-center gap-2 border border-dashed border-ink-soft/40 px-4 text-sm text-ink-muted transition-colors hover:border-brand hover:text-brand"
      >
        <Plus className="h-4 w-4" aria-hidden />
        Tambah varian
      </button>
    </div>
  );
}
