"use client";

import { useEffect, useMemo, useState } from "react";
import { useFormState } from "react-dom";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, Plus, RotateCcw, X } from "lucide-react";
import { savePageContent } from "@/app/(admin)/admin/pages/actions";
import type { ContentSaveState } from "@/app/(admin)/admin/homepage/actions";
import {
  FieldLabel,
  Group,
  IdOnlyContext,
  LField,
  SaveBar,
  Square,
  areaCls,
  inputCls,
} from "@/components/admin/content-fields";
import { ImageField as ImageUpload } from "@/components/admin/image-field";
import { safeHref } from "@/lib/home-content";
import { PAGES, type PageSlug } from "@/lib/pages";
import {
  emptyItem,
  type Doc,
  type Field,
  type ItemField,
  type L,
  type ListField,
} from "@/lib/pages/schema";
import { assetUrl } from "@/lib/assets";
import { cn } from "@/lib/utils";

const same = (a: unknown, b: unknown) =>
  JSON.stringify(a) === JSON.stringify(b);
type Values = Record<string, unknown>;

/** Schema-driven editor for one menu page (see lib/pages). */
export function PageEditor({
  slug,
  initial,
  updatedAt,
}: {
  slug: PageSlug;
  initial: Doc;
  updatedAt: string | null;
}) {
  const { schema, defaults } = PAGES[slug] as {
    schema: (typeof PAGES)[PageSlug]["schema"];
    defaults: Doc;
  };
  const router = useRouter();
  const save = useMemo(() => savePageContent.bind(null, slug), [slug]);
  const [state, action] = useFormState<ContentSaveState, FormData>(save, null);
  const [saved, setSaved] = useState(initial);
  const [doc, setDoc] = useState(initial);
  const dirty = !same(doc, saved);

  useEffect(() => {
    if (state?.ok) {
      setSaved(doc);
      router.refresh();
    }
    // Only when a save completes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const setSection = (id: string, values: Values) =>
    setDoc((prev) => ({ ...prev, [id]: values }));

  return (
    <IdOnlyContext.Provider value={!!schema.idOnly}>
      <form action={action}>
        <input type="hidden" name="content" value={JSON.stringify(doc)} />

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[260px_1fr]">
          <aside className="hidden lg:sticky lg:top-6 lg:block lg:self-start">
            <h2 className="font-display text-xl tracking-tight">
              Bagian halaman
            </h2>
            <p className="mt-1 text-[13px] text-ink-soft">
              Urut dari atas ke bawah, sama seperti di halaman.
            </p>
            <ol className="mt-4 divide-y divide-line border border-line bg-paper">
              {schema.sections.map((s, i) => {
                const changed = !same(doc[s.id], defaults[s.id]);
                return (
                  <li key={s.id}>
                    <a
                      href={`#${s.id}`}
                      className="flex min-h-12 items-center gap-3 px-3 py-2 text-sm hover:text-brand"
                    >
                      <span className="w-5 text-center text-[11px] tabular-nums text-ink-soft">
                        {i + 1}
                      </span>
                      <span className="flex-1">{s.title}</span>
                      {changed && (
                        <span
                          className="h-1.5 w-1.5 rounded-full bg-brand"
                          title="Sudah diubah"
                        />
                      )}
                    </a>
                  </li>
                );
              })}
            </ol>
            <p className="mt-3 flex items-center gap-2 text-[12px] text-ink-soft">
              <span className="h-1.5 w-1.5 rounded-full bg-brand" /> berbeda
              dari teks bawaan
            </p>
          </aside>

          <div className="min-w-0 space-y-12">
            {schema.sections.map((s) => {
              const values = (doc[s.id] ?? {}) as Values;
              const defs = (defaults[s.id] ?? {}) as Values;
              return (
                <Group
                  key={s.id}
                  id={s.id}
                  title={s.title}
                  description={s.hint ?? ""}
                  changed={!same(values, defs)}
                  onReset={() => setSection(s.id, defs)}
                >
                  {s.fields.map((f) => (
                    <FieldInput
                      key={f.key}
                      field={f}
                      value={values[f.key]}
                      def={defs[f.key]}
                      onChange={(v) =>
                        setSection(s.id, { ...values, [f.key]: v })
                      }
                    />
                  ))}
                </Group>
              );
            })}
          </div>
        </div>

        <SaveBar
          dirty={dirty}
          state={state}
          updatedAt={updatedAt}
          onDiscard={() => setDoc(saved)}
          preview={{ href: schema.path, label: `Lihat ${schema.name}` }}
        />
      </form>
    </IdOnlyContext.Provider>
  );
}

function FieldInput({
  field,
  value,
  def,
  onChange,
  inList = false,
}: {
  field: Field;
  value: unknown;
  def: unknown;
  onChange: (v: unknown) => void;
  inList?: boolean;
}) {
  switch (field.type) {
    case "list":
      return (
        <ListInput
          field={field}
          value={(value as Values[]) ?? []}
          onChange={onChange}
        />
      );

    case "text":
      return (
        <LField
          label={field.label}
          hint={field.hint}
          multiline={field.multiline}
          value={(value as L) ?? { id: "", en: "" }}
          def={inList ? { id: "", en: "" } : ((def as L) ?? { id: "", en: "" })}
          onChange={onChange}
        />
      );

    case "plain": {
      const props = {
        value: (value as string) ?? "",
        placeholder: inList
          ? (field.placeholder ?? "")
          : ((def as string) ?? ""),
        "aria-label": field.label,
        onChange: (
          e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
        ) => onChange(e.target.value),
      };
      return (
        <label className="block">
          <Label field={field} />
          {field.multiline ? (
            <textarea rows={2} {...props} className={areaCls} />
          ) : (
            <input {...props} className={inputCls} />
          )}
        </label>
      );
    }

    case "link": {
      const v = (value as string) ?? "";
      const bad = v.trim() !== "" && !safeHref(v);
      return (
        <label className="block">
          <Label field={field} />
          <input
            value={v}
            placeholder={(def as string) || "https:// atau /halaman"}
            onChange={(e) => onChange(e.target.value)}
            aria-invalid={bad}
            className={cn(
              inputCls,
              "font-mono text-[13px]",
              bad && "border-brand",
            )}
          />
          {bad && (
            <span className="mt-1 block text-[12px] text-brand">
              Tautan harus diawali https:// atau / (contoh: /products). Tautan
              ini tidak akan disimpan.
            </span>
          )}
        </label>
      );
    }

    case "image": {
      const v = (value as string) ?? "";
      return (
        <div className="max-w-sm">
          <Label field={field} />
          <ImageUpload
            folder="pages"
            url={v ? assetUrl(v) : null}
            aspect={field.aspect ?? "aspect-[4/3]"}
            onChange={(key) => onChange(key)}
          />
          {!inList && v !== def && (
            <button
              type="button"
              onClick={() => onChange(def)}
              className="mt-1 inline-flex h-9 items-center gap-1.5 text-[12px] text-ink-soft hover:text-ink"
            >
              <RotateCcw className="h-3 w-3" />
              Pakai gambar bawaan
            </button>
          )}
        </div>
      );
    }
  }
}

function Label({ field }: { field: ItemField }) {
  return (
    <FieldLabel>
      {field.label}
      {field.hint && (
        <span className="ml-2 font-normal text-ink-soft">{field.hint}</span>
      )}
    </FieldLabel>
  );
}

/** Repeating rows (stores, timeline, tiers…): add, remove, reorder. */
function ListInput({
  field,
  value,
  onChange,
}: {
  field: ListField;
  value: Values[];
  onChange: (v: Values[]) => void;
}) {
  const move = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= value.length) return;
    const next = [...value];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };
  const titleOf = (item: Values) => {
    const first = field.fields[0];
    const v = item[first.key];
    return (
      (first.type === "text" ? (v as L)?.id : (v as string)) ||
      `${field.item[0].toUpperCase()}${field.item.slice(1)} baru`
    );
  };

  return (
    <div>
      <FieldLabel>
        {field.label}
        <span className="ml-2 font-normal text-ink-soft">
          {value.length} dari maks. {field.max}
          {field.hint ? ` · ${field.hint}` : ""}
        </span>
      </FieldLabel>

      {value.length === 0 && (
        <p className="border border-dashed border-line px-4 py-6 text-center text-sm text-ink-soft">
          Belum ada {field.item}. Halaman menampilkan pesan kosong.
        </p>
      )}

      <ol className="space-y-4">
        {value.map((item, i) => (
          <li key={i} className="border border-line bg-paper">
            <div className="flex items-center gap-2 border-b border-line bg-bone/50 py-1 pl-4 pr-1">
              <span className="w-5 text-[11px] tabular-nums text-ink-soft">
                {i + 1}
              </span>
              <span className="min-w-0 flex-1 truncate text-sm font-medium">
                {titleOf(item)}
              </span>
              <Square
                label={`Naikkan ${field.item} ${i + 1}`}
                disabled={i === 0}
                onClick={() => move(i, -1)}
              >
                <ArrowUp className="h-3.5 w-3.5" />
              </Square>
              <Square
                label={`Turunkan ${field.item} ${i + 1}`}
                disabled={i === value.length - 1}
                onClick={() => move(i, 1)}
              >
                <ArrowDown className="h-3.5 w-3.5" />
              </Square>
              <Square
                label={`Hapus ${field.item} ${i + 1}`}
                disabled={value.length <= field.min}
                className="hover:text-brand"
                onClick={() => {
                  if (window.confirm(`Hapus ${field.item} "${titleOf(item)}"?`))
                    onChange(value.filter((_, j) => j !== i));
                }}
              >
                <X className="h-3.5 w-3.5" />
              </Square>
            </div>
            <div className="space-y-5 p-4">
              {field.fields.map((sub) => (
                <FieldInput
                  key={sub.key}
                  field={sub}
                  value={item[sub.key]}
                  def={undefined}
                  inList
                  onChange={(v) =>
                    onChange(
                      value.map((x, j) =>
                        j === i ? { ...x, [sub.key]: v } : x,
                      ),
                    )
                  }
                />
              ))}
            </div>
          </li>
        ))}
      </ol>

      {value.length < field.max && (
        <button
          type="button"
          onClick={() => onChange([...value, emptyItem(field.fields)])}
          className="mt-3 inline-flex h-11 items-center gap-1.5 border border-dashed border-line px-4 text-sm text-ink-soft hover:border-brand hover:text-brand"
        >
          <Plus className="h-3.5 w-3.5" />
          Tambah {field.item}
        </button>
      )}
      <p className="mt-2 text-[12px] text-ink-soft">
        Baris yang semua teksnya kosong tidak disimpan.
        {field.min > 0 && ` Minimal ${field.min} ${field.item}.`}
      </p>
    </div>
  );
}
