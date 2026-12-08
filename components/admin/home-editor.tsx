"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useFormState, useFormStatus } from "react-dom";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, ArrowUpRight, Check, Plus, RotateCcw, X } from "lucide-react";
import { saveHomeContent, type ContentSaveState } from "@/app/(admin)/admin/homepage/actions";
import { ImageField } from "@/components/admin/image-field";
import { Button } from "@/components/ui/button";
import {
  HOME_DEFAULTS,
  SECTION_LABELS,
  type HomeContent,
  type L,
  type SectionKey,
} from "@/lib/home-content";
import { assetUrl } from "@/lib/assets";
import { cn } from "@/lib/utils";

type Part = Exclude<keyof HomeContent, "sections">;

/** Field groups shown in the editor, in page order; `banner` lives on its own page. */
const PART_OF: Partial<Record<SectionKey, Part>> = {
  finder: "finder",
  range: "range",
  bundles: "bundle",
  assurance: "assurance",
  marketplaces: "marketplaces",
  newsletter: "newsletter",
};

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

export function HomeEditor({
  initial,
  updatedAt,
  activeBanner,
}: {
  initial: HomeContent;
  updatedAt: string | null;
  activeBanner: string | null;
}) {
  const router = useRouter();
  const [state, action] = useFormState<ContentSaveState, FormData>(saveHomeContent, null);
  const [saved, setSaved] = useState(initial);
  const [c, setC] = useState(initial);
  const dirty = !same(c, saved);

  useEffect(() => {
    if (state?.ok) {
      setSaved(c);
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

  function set<K extends Part>(part: K, value: HomeContent[K]) {
    setC((prev) => ({ ...prev, [part]: value }));
  }

  function moveSection(i: number, dir: -1 | 1) {
    setC((prev) => {
      const next = [...prev.sections];
      const j = i + dir;
      if (j < 0 || j >= next.length) return prev;
      [next[i], next[j]] = [next[j], next[i]];
      return { ...prev, sections: next };
    });
  }

  const visible = c.sections.filter((s) => s.visible).length;

  return (
    <form action={action}>
      <input type="hidden" name="content" value={JSON.stringify(c)} />

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[340px_1fr]">
        {/* Page outline: order + visibility */}
        <aside className="lg:sticky lg:top-6 lg:self-start">
          <h2 className="font-display text-xl tracking-tight">Susunan halaman</h2>
          <p className="mt-1 text-[13px] text-ink-soft">
            Atur urutan dan tampilkan atau sembunyikan bagian. {visible} dari {c.sections.length} tampil.
          </p>
          <ol className="mt-4 border border-line bg-paper divide-y divide-line">
            <li className="flex min-h-14 items-center gap-3 px-3 py-2">
              <span className="w-6 text-center text-[11px] tabular-nums text-ink-soft">1</span>
              <a href="#hero" className="min-w-0 flex-1 text-sm font-medium hover:text-brand">
                Hero
                <span className="block text-[11px] font-normal text-ink-soft">Selalu di atas</span>
              </a>
            </li>
            {c.sections.map((s, i) => {
              const meta = SECTION_LABELS[s.key];
              const anchor = s.key === "banner" ? undefined : `#${s.key}`;
              return (
                <li key={s.key} className={cn("flex min-h-14 items-center gap-2 px-3 py-2", !s.visible && "bg-bone/60")}>
                  <span className="w-6 text-center text-[11px] tabular-nums text-ink-soft">{i + 2}</span>
                  <div className={cn("min-w-0 flex-1", !s.visible && "text-ink-soft")}>
                    {anchor ? (
                      <a href={anchor} className="tap text-sm font-medium hover:text-brand">
                        {meta.name}
                      </a>
                    ) : (
                      <Link href="/admin/banners" className="tap text-sm font-medium hover:text-brand">
                        {meta.name}
                      </Link>
                    )}
                    <span className="block truncate text-[11px] text-ink-soft">
                      {s.key === "banner" ? activeBanner ?? "Tidak ada banner aktif" : meta.hint}
                    </span>
                  </div>
                  <div className="flex shrink-0 items-center">
                    <Square label={`Naikkan ${meta.name}`} disabled={i === 0} onClick={() => moveSection(i, -1)}>
                      <ArrowUp className="h-3.5 w-3.5" />
                    </Square>
                    <Square
                      label={`Turunkan ${meta.name}`}
                      disabled={i === c.sections.length - 1}
                      onClick={() => moveSection(i, 1)}
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </Square>
                    <label className="inline-flex h-11 w-11 cursor-pointer items-center justify-center" title={s.visible ? "Sembunyikan" : "Tampilkan"}>
                      <input
                        type="checkbox"
                        checked={s.visible}
                        onChange={(e) =>
                          setC((prev) => ({
                            ...prev,
                            sections: prev.sections.map((x) => (x.key === s.key ? { ...x, visible: e.target.checked } : x)),
                          }))
                        }
                        className="peer sr-only"
                        aria-label={`Tampilkan ${meta.name}`}
                      />
                      <span className="relative h-5 w-9 rounded-full bg-line transition-colors peer-checked:bg-ink peer-focus-visible:ring-2 peer-focus-visible:ring-brand after:absolute after:left-0.5 after:top-0.5 after:h-4 after:w-4 after:rounded-full after:bg-paper after:transition-transform peer-checked:after:translate-x-4" />
                    </label>
                  </div>
                </li>
              );
            })}
          </ol>
          {!same(c.sections, HOME_DEFAULTS.sections) && (
            <button
              type="button"
              onClick={() => setC((prev) => ({ ...prev, sections: HOME_DEFAULTS.sections }))}
              className="mt-3 inline-flex h-11 items-center gap-1.5 text-[13px] text-ink-soft hover:text-ink"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Kembalikan susunan bawaan
            </button>
          )}
        </aside>

        {/* Copy */}
        <div className="min-w-0 space-y-12">
          <Group
            id="hero"
            title="Hero"
            description="Bagian pertama yang dilihat pengunjung."
            changed={!same(c.hero, HOME_DEFAULTS.hero)}
            onReset={() => set("hero", HOME_DEFAULTS.hero)}
          >
            <LField label="Label kecil" value={c.hero.eyebrow} def={HOME_DEFAULTS.hero.eyebrow} onChange={(v) => set("hero", { ...c.hero, eyebrow: v })} />
            <LField label="Judul baris 1" value={c.hero.titleTop} def={HOME_DEFAULTS.hero.titleTop} onChange={(v) => set("hero", { ...c.hero, titleTop: v })} />
            <LField
              label="Judul baris 2"
              hint="Tampil miring, warna brand"
              value={c.hero.titleBottom}
              def={HOME_DEFAULTS.hero.titleBottom}
              onChange={(v) => set("hero", { ...c.hero, titleBottom: v })}
            />
            <LField label="Paragraf" multiline value={c.hero.subtitle} def={HOME_DEFAULTS.hero.subtitle} onChange={(v) => set("hero", { ...c.hero, subtitle: v })} />
            <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
              <ButtonFields
                title="Tombol utama"
                label={c.hero.primaryLabel}
                labelDef={HOME_DEFAULTS.hero.primaryLabel}
                href={c.hero.primaryHref}
                hrefDef={HOME_DEFAULTS.hero.primaryHref}
                onLabel={(v) => set("hero", { ...c.hero, primaryLabel: v })}
                onHref={(v) => set("hero", { ...c.hero, primaryHref: v })}
              />
              <ButtonFields
                title="Tombol kedua"
                label={c.hero.secondaryLabel}
                labelDef={HOME_DEFAULTS.hero.secondaryLabel}
                href={c.hero.secondaryHref}
                hrefDef={HOME_DEFAULTS.hero.secondaryHref}
                onLabel={(v) => set("hero", { ...c.hero, secondaryLabel: v })}
                onHref={(v) => set("hero", { ...c.hero, secondaryHref: v })}
              />
            </div>
            <div className="max-w-xs">
              <FieldLabel>Gambar produk</FieldLabel>
              <ImageField
                folder="home"
                url={assetUrl(c.hero.image)}
                aspect="aspect-square"
                contain
                onChange={(key) => set("hero", { ...c.hero, image: key })}
              />
              <p className="mt-2 text-[12px] text-ink-soft">PNG transparan paling bagus: botol seolah berdiri di halaman.</p>
            </div>
          </Group>

          {c.sections.map(({ key }) => {
            const part = PART_OF[key];
            if (!part) return null;
            const meta = SECTION_LABELS[key];
            const hidden = !c.sections.find((s) => s.key === key)?.visible;
            const groupProps = {
              id: key,
              title: meta.name,
              description: hidden ? "Disembunyikan dari beranda. Teks tetap tersimpan." : meta.hint,
              muted: hidden,
              changed: !same(c[part], HOME_DEFAULTS[part]),
              onReset: () => set(part, HOME_DEFAULTS[part] as never),
            };

            if (part === "finder" || part === "range" || part === "bundle") {
              const h = c[part];
              const d = HOME_DEFAULTS[part];
              return (
                <Group key={key} {...groupProps}>
                  <LField label="Label kecil" value={h.eyebrow} def={d.eyebrow} onChange={(v) => set(part, { ...h, eyebrow: v })} />
                  <LField label="Judul" value={h.title} def={d.title} onChange={(v) => set(part, { ...h, title: v })} />
                  <LField label="Paragraf" multiline value={h.subtitle} def={d.subtitle} onChange={(v) => set(part, { ...h, subtitle: v })} />
                </Group>
              );
            }

            if (part === "newsletter") {
              const h = c.newsletter;
              const d = HOME_DEFAULTS.newsletter;
              return (
                <Group key={key} {...groupProps}>
                  <LField label="Label kecil" value={h.eyebrow} def={d.eyebrow} onChange={(v) => set(part, { ...h, eyebrow: v })} />
                  <LField label="Judul" value={h.title} def={d.title} onChange={(v) => set(part, { ...h, title: v })} />
                  <LField label="Paragraf" multiline value={h.subtitle} def={d.subtitle} onChange={(v) => set(part, { ...h, subtitle: v })} />
                  <LField label="Teks tombol" value={h.cta} def={d.cta} onChange={(v) => set(part, { ...h, cta: v })} />
                </Group>
              );
            }

            if (part === "assurance") {
              const a = c.assurance;
              const d = HOME_DEFAULTS.assurance;
              return (
                <Group key={key} {...groupProps}>
                  <LField label="Judul" value={a.title} def={d.title} onChange={(v) => set(part, { ...a, title: v })} />
                  <ol className="space-y-6">
                    {a.items.map((item, i) => {
                      const update = (next: typeof item) =>
                        set(part, { ...a, items: a.items.map((x, j) => (j === i ? next : x)) });
                      return (
                        <li key={i} className="grid grid-cols-[28px_1fr] gap-3">
                          <span className="pt-7 text-center font-display text-lg tabular-nums text-ink-soft">{i + 1}</span>
                          <div className="space-y-3">
                            <LField label="Poin" value={item.title} def={d.items[i].title} onChange={(v) => update({ ...item, title: v })} />
                            <LField label="Penjelasan" multiline value={item.body} def={d.items[i].body} onChange={(v) => update({ ...item, body: v })} />
                          </div>
                        </li>
                      );
                    })}
                  </ol>
                </Group>
              );
            }

            const m = c.marketplaces;
            const d = HOME_DEFAULTS.marketplaces;
            return (
              <Group key={key} {...groupProps}>
                <LField label="Label kecil" value={m.eyebrow} def={d.eyebrow} onChange={(v) => set(part, { ...m, eyebrow: v })} />
                <LField label="Judul" value={m.title} def={d.title} onChange={(v) => set(part, { ...m, title: v })} />
                <div>
                  <FieldLabel>Tautan toko</FieldLabel>
                  <ul className="space-y-2">
                    {m.links.map((link, i) => {
                      const update = (next: typeof link) =>
                        set(part, { ...m, links: m.links.map((x, j) => (j === i ? next : x)) });
                      return (
                        <li key={i} className="grid grid-cols-[110px_1fr_auto] gap-2 sm:grid-cols-[160px_1fr_auto]">
                          <input
                            value={link.name}
                            onChange={(e) => update({ ...link, name: e.target.value })}
                            placeholder="Nama"
                            aria-label={`Nama toko ${i + 1}`}
                            className={inputCls}
                          />
                          <input
                            value={link.href}
                            onChange={(e) => update({ ...link, href: e.target.value })}
                            placeholder="https://"
                            aria-label={`Tautan toko ${i + 1}`}
                            className={inputCls + " font-mono text-[13px]"}
                          />
                          <Square
                            label={`Hapus ${link.name || "tautan"}`}
                            className="hover:text-brand"
                            onClick={() => set(part, { ...m, links: m.links.filter((_, j) => j !== i) })}
                          >
                            <X className="h-3.5 w-3.5" />
                          </Square>
                        </li>
                      );
                    })}
                  </ul>
                  {m.links.length < 12 && (
                    <button
                      type="button"
                      onClick={() => set(part, { ...m, links: [...m.links, { name: "", href: "" }] })}
                      className="mt-2 inline-flex h-11 items-center gap-1.5 border border-dashed border-line px-4 text-sm text-ink-soft hover:border-brand hover:text-brand"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Tambah toko
                    </button>
                  )}
                  <p className="mt-2 text-[12px] text-ink-soft">
                    Baris tanpa nama atau tautan https:// tidak disimpan. Tanpa tautan, bagian ini disembunyikan.
                  </p>
                </div>
              </Group>
            );
          })}
        </div>
      </div>

      <SaveBar dirty={dirty} state={state} updatedAt={updatedAt} onDiscard={() => setC(saved)} />
    </form>
  );
}

// ----- Pieces ----------------------------------------------------------------------------

const inputCls =
  "h-11 w-full border border-line bg-transparent px-3 text-sm text-ink outline-none focus:border-brand transition-colors";
const areaCls =
  "w-full border border-line bg-transparent px-3 py-2.5 text-sm leading-relaxed text-ink outline-none focus:border-brand transition-colors";

function Group({
  id,
  title,
  description,
  changed,
  muted,
  onReset,
  children,
}: {
  id: string;
  title: string;
  description: string;
  changed: boolean;
  muted?: boolean;
  onReset: () => void;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-6 border-t border-line pt-6">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className={cn("font-display text-2xl tracking-tight", muted && "text-ink-soft")}>{title}</h2>
          <p className="mt-1 text-[13px] text-ink-soft">{description}</p>
        </div>
        {changed && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex h-11 items-center gap-1.5 px-2 text-[13px] text-ink-soft hover:text-ink"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Pakai teks bawaan
          </button>
        )}
      </div>
      <div className={cn("space-y-5", muted && "opacity-70")}>{children}</div>
    </section>
  );
}

function FieldLabel({ children }: { children: React.ReactNode }) {
  return <span className="mb-1.5 block text-[12px] font-medium text-ink-muted">{children}</span>;
}

/** Indonesian and English side by side. Empty falls back to the built-in text (shown as placeholder). */
function LField({
  label,
  hint,
  value,
  def,
  onChange,
  multiline,
}: {
  label: string;
  hint?: string;
  value: L;
  def: L;
  onChange: (v: L) => void;
  multiline?: boolean;
}) {
  return (
    <div>
      <FieldLabel>
        {label}
        {hint && <span className="ml-2 font-normal text-ink-soft">{hint}</span>}
      </FieldLabel>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {(["id", "en"] as const).map((lang) => {
          const props = {
            value: value[lang],
            placeholder: def[lang],
            "aria-label": `${label} (${lang.toUpperCase()})`,
            onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
              onChange({ ...value, [lang]: e.target.value }),
          };
          return (
            <div key={lang} className="relative">
              <span className="pointer-events-none absolute right-2 top-2 bg-bone px-1.5 py-0.5 text-[10px] font-medium tracking-wider text-ink-soft">
                {lang.toUpperCase()}
              </span>
              {multiline ? (
                <textarea rows={3} {...props} className={areaCls + " pr-11"} />
              ) : (
                <input {...props} className={inputCls + " pr-11"} />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ButtonFields({
  title,
  label,
  labelDef,
  href,
  hrefDef,
  onLabel,
  onHref,
}: {
  title: string;
  label: L;
  labelDef: L;
  href: string;
  hrefDef: string;
  onLabel: (v: L) => void;
  onHref: (v: string) => void;
}) {
  return (
    <fieldset className="border border-line p-4">
      <legend className="px-1 text-[12px] font-medium text-ink-muted">{title}</legend>
      <div className="space-y-3">
        <LField label="Teks" value={label} def={labelDef} onChange={onLabel} />
        <label className="block">
          <FieldLabel>Tautan</FieldLabel>
          <input
            value={href}
            placeholder={hrefDef}
            onChange={(e) => onHref(e.target.value)}
            className={inputCls + " font-mono text-[13px]"}
          />
        </label>
      </div>
    </fieldset>
  );
}

function Square({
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
        "inline-flex h-11 w-9 items-center justify-center text-ink-soft transition-colors hover:bg-bone hover:text-ink disabled:opacity-25 disabled:hover:bg-transparent",
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
}

function SaveBar({
  dirty,
  state,
  updatedAt,
  onDiscard,
}: {
  dirty: boolean;
  state: ContentSaveState;
  updatedAt: string | null;
  onDiscard: () => void;
}) {
  const { pending } = useFormStatus();
  const when = useMemo(() => {
    const d = state?.ok && state.at ? new Date(state.at) : updatedAt ? new Date(updatedAt) : null;
    return d?.toLocaleString("id-ID", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  }, [state, updatedAt]);

  return (
    <div className="sticky bottom-0 z-10 -mx-5 mt-12 border-t border-line bg-paper/95 px-5 py-3 backdrop-blur-sm sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="text-[13px]" aria-live="polite">
          {state && !state.ok ? (
            <span className="text-brand">{state.message}</span>
          ) : dirty ? (
            <span className="text-ink">Ada perubahan yang belum disimpan.</span>
          ) : state?.ok ? (
            <span className="inline-flex items-center gap-1.5 text-ink">
              <Check className="h-3.5 w-3.5 text-brand" />
              Tersimpan dan sudah tayang.
            </span>
          ) : (
            <span className="text-ink-soft">{when ? `Terakhir diubah ${when}` : "Masih memakai teks bawaan."}</span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-11 items-center gap-1.5 px-3 text-sm text-ink-soft hover:text-ink"
          >
            Lihat beranda
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
          {dirty && (
            <button
              type="button"
              onClick={onDiscard}
              disabled={pending}
              className="inline-flex h-11 items-center border border-line px-4 text-sm hover:bg-bone"
            >
              Batalkan
            </button>
          )}
          <Button type="submit" size="md" variant="primary" disabled={!dirty || pending}>
            {pending ? "Menyimpan…" : "Simpan & tayangkan"}
          </Button>
        </div>
      </div>
    </div>
  );
}
