"use client";

import Link from "next/link";
import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Download, Eye, EyeOff, Pencil, Plus, Search, Trash2, X } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/page-header";
import { StatusPill } from "@/components/admin/status-pill";
import { deleteProduct, setProductPublished } from "@/app/(admin)/admin/products/actions";
import type { Category, Product } from "@/lib/data";
import { formatRupiah } from "@/lib/admin-data";
import { cn } from "@/lib/utils";
import { isSoldOut, totalStock } from "@/lib/variants";

type Tab = "all" | "draft" | "low" | "out";

const LOW = 10;
const isLow = (p: Product) => {
  const n = totalStock(p);
  return n !== null && n > 0 && n <= LOW;
};
const isOut = isSoldOut;

export function ProductsView({ products, categories }: { products: Product[]; categories: Category[] }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [tab, setTab] = useState<Tab>("all");
  const [confirming, setConfirming] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [, startTransition] = useTransition();

  const totals = useMemo(
    () => ({
      all: products.length,
      draft: products.filter((p) => !p.isPublished).length,
      low: products.filter(isLow).length,
      out: products.filter(isOut).length,
    }),
    [products],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      if (category !== "all" && p.category !== category) return false;
      if (tab === "draft" && p.isPublished) return false;
      if (tab === "low" && !isLow(p)) return false;
      if (tab === "out" && !isOut(p)) return false;
      if (q) return [p.name, p.slug, p.id].some((s) => s.toLowerCase().includes(q));
      return true;
    });
  }, [products, query, category, tab]);

  function run(id: string, fn: () => Promise<void>, failMsg: string) {
    setBusy(id);
    setError("");
    startTransition(async () => {
      try {
        await fn();
        router.refresh();
      } catch {
        setError(failMsg);
      } finally {
        setBusy(null);
        setConfirming(null);
      }
    });
  }

  const tabs: { key: Tab; label: string; count: number }[] = [
    { key: "all", label: "Semua", count: totals.all },
    { key: "draft", label: "Draft", count: totals.draft },
    { key: "low", label: `Menipis (≤${LOW})`, count: totals.low },
    { key: "out", label: "Habis", count: totals.out },
  ];

  return (
    <div className="max-w-[1280px] mx-auto">
      <AdminPageHeader
        eyebrow="Studio · Commerce"
        title="Produk"
        description="Kelola katalog, harga, stok, dan visibilitas. Perubahan langsung tampil di toko."
        actions={
          <>
            <a
              href="/admin/products/export"
              className="inline-flex h-11 items-center gap-1.5 border border-line px-4 text-[13px] text-ink-soft transition-colors hover:bg-bone hover:text-ink"
            >
              <Download className="h-3.5 w-3.5" />
              Ekspor CSV
            </a>
            <Link
              href="/admin/products/new"
              className="inline-flex h-11 items-center gap-1.5 bg-ink px-4 text-[13px] font-medium text-paper transition-colors hover:bg-brand"
            >
              <Plus className="h-3.5 w-3.5" />
              Tambah produk
            </Link>
          </>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-line border border-line mb-6">
        <SummaryCell label="Tayang" value={totals.all - totals.draft} sub={`${totals.draft} draft`} />
        <SummaryCell label="Kategori" value={categories.length} />
        <SummaryCell label="Stok menipis" value={totals.low} sub={`≤ ${LOW} unit`} tone={totals.low ? "warn" : undefined} />
        <SummaryCell label="Stok habis" value={totals.out} tone={totals.out ? "neg" : undefined} />
      </div>

      {error && (
        <p role="alert" className="mb-4 bg-brand-soft px-4 py-3 text-sm text-brand-ink">
          {error}
        </p>
      )}

      <div className="bg-paper border border-line">
        <div role="tablist" aria-label="Filter stok" className="relative flex items-center border-b border-line overflow-x-auto scrollbar-hide">
          {tabs.map((t) => {
            const active = tab === t.key;
            return (
              <button
                key={t.key}
                role="tab"
                aria-selected={active}
                onClick={() => setTab(t.key)}
                className={cn(
                  "relative h-12 px-5 inline-flex items-center gap-2 text-[13px] whitespace-nowrap",
                  active ? "text-ink" : "text-ink-soft hover:text-ink",
                )}
              >
                {t.label}
                <span
                  className={cn(
                    "inline-flex items-center justify-center min-w-[20px] h-[18px] px-1 text-[10px] tabular-nums",
                    active ? "bg-ink text-paper" : "bg-bone text-ink-soft",
                  )}
                >
                  {t.count}
                </span>
                {active && <span className="absolute left-0 right-0 -bottom-px h-[2px] bg-ink" />}
              </button>
            );
          })}
        </div>

        <div className="px-5 py-3 flex flex-wrap items-center gap-3 border-b border-line">
          <div className="relative flex-1 min-w-[220px] max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-ink-soft" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari nama, slug, atau ID…"
              aria-label="Cari produk"
              className="w-full h-10 pl-9 pr-8 bg-paper border border-line text-[13px] focus:outline-none focus:border-brand transition-colors"
            />
            {query && (
              <button
                onClick={() => setQuery("")}
                className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8 inline-flex items-center justify-center text-ink-soft hover:text-ink"
                aria-label="Hapus pencarian"
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </div>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            aria-label="Kategori"
            className="h-10 px-3 bg-paper border border-line text-[13px] focus:outline-none focus:border-brand transition-colors"
          >
            <option value="all">Semua kategori</option>
            {categories.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name.id}
              </option>
            ))}
          </select>
        </div>

        {/* Phones: stacked rows */}
        <ul className="md:hidden divide-y divide-line">
          {filtered.map((p) => {
            const pending = busy === p.id;
            const href = `/admin/products/${encodeURIComponent(p.id)}`;
            return (
              <li key={p.id} className={cn("px-4 py-4", pending && "opacity-50")}>
                <Link href={href} className="flex gap-3">
                  <div className="h-16 w-16 shrink-0 overflow-hidden bg-bone">
                    {p.images[0] && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={p.images[0]} alt="" className={cn("h-full w-full object-contain", !p.isPublished && "grayscale")} />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="font-medium leading-snug text-ink">{p.name}</div>
                    <div className="mt-1 flex flex-wrap items-baseline gap-x-2 text-[13px] tabular-nums">
                      <span>{formatRupiah(p.price)}</span>
                      <span className="text-ink-soft">·</span>
                      <span className={cn(isOut(p) && "text-brand font-medium", totalStock(p) === null && "text-ink-soft")}>
                        {totalStock(p) === null ? "Stok tak dilacak" : `Stok ${totalStock(p)}`}
                        {p.variants.length > 0 && ` · ${p.variants.length} varian`}
                      </span>
                    </div>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {p.isPublished ? <StatusPill tone="pos">Tayang</StatusPill> : <StatusPill tone="neutral">Draft</StatusPill>}
                      {isOut(p) && <StatusPill tone="neg">Habis</StatusPill>}
                      {isLow(p) && <StatusPill tone="warn">Menipis</StatusPill>}
                    </div>
                  </div>
                </Link>
                <div className="mt-2 flex items-center justify-end gap-1">
                  {confirming === p.id ? (
                    <>
                      <span className="mr-1 text-[12px] text-ink-muted">Hapus permanen?</span>
                      <button
                        onClick={() => run(p.id, () => deleteProduct(p.id), `Gagal menghapus ${p.name}.`)}
                        disabled={pending}
                        className="h-11 px-4 bg-brand text-paper text-[13px] font-medium"
                      >
                        Hapus
                      </button>
                      <button onClick={() => setConfirming(null)} className="h-11 px-4 border border-line text-[13px]" autoFocus>
                        Batal
                      </button>
                    </>
                  ) : (
                    <>
                      <Link href={href} className="inline-flex h-11 items-center gap-1.5 px-3 text-[13px] text-ink-muted">
                        <Pencil className="h-3.5 w-3.5" />
                        Edit
                      </Link>
                      <button
                        type="button"
                        disabled={pending}
                        onClick={() => run(p.id, () => setProductPublished(p.id, !p.isPublished), `Gagal mengubah status ${p.name}.`)}
                        className="inline-flex h-11 items-center gap-1.5 px-3 text-[13px] text-ink-muted"
                      >
                        {p.isPublished ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                        {p.isPublished ? "Sembunyikan" : "Tayangkan"}
                      </button>
                      <button
                        type="button"
                        disabled={pending}
                        onClick={() => setConfirming(p.id)}
                        aria-label={`Hapus ${p.name}`}
                        className="inline-flex h-11 w-11 items-center justify-center text-ink-soft hover:text-brand"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </>
                  )}
                </div>
              </li>
            );
          })}
          {filtered.length === 0 && (
            <li className="px-5 py-14 text-center text-ink-soft">
              <div className="font-display text-[18px] text-ink mb-1">
                {products.length === 0 ? "Belum ada produk" : "Tidak ada yang cocok"}
              </div>
            </li>
          )}
        </ul>

        <div className="hidden md:block relative overflow-x-auto">
          <table className="w-full text-[13px]">
            <thead>
              <tr className="text-left text-[10px] uppercase tracking-[0.18em] text-ink-soft border-b border-line">
                <th className="font-medium px-5 py-3">Produk</th>
                <th className="font-medium px-5 py-3">Kategori</th>
                <th className="font-medium px-5 py-3 text-right">Harga</th>
                <th className="font-medium px-5 py-3 text-right">Stok</th>
                <th className="font-medium px-5 py-3">Status</th>
                <th className="font-medium px-5 py-3 text-right">
                  <span className="sr-only">Aksi</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {filtered.map((p) => {
                const cat = categories.find((c) => c.slug === p.category);
                const pending = busy === p.id;
                return (
                  <tr key={p.id} className={cn("hover:bg-bone/40 transition-colors", pending && "opacity-50")}>
                    <td className="px-5 py-3">
                      <Link href={`/admin/products/${encodeURIComponent(p.id)}`} className="flex items-center gap-3 group">
                        <div className="h-12 w-12 shrink-0 bg-bone overflow-hidden">
                          {p.images[0] && (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={p.images[0]} alt="" className={cn("h-full w-full object-cover", !p.isPublished && "grayscale")} />
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="font-medium text-ink truncate max-w-[280px] group-hover:text-brand">{p.name}</div>
                          <div className="text-[11px] text-ink-soft mt-0.5 truncate max-w-[280px]">
                            /{p.slug} · {p.size}
                          </div>
                        </div>
                      </Link>
                    </td>
                    <td className="px-5 py-3 text-ink-muted">{cat?.name.id ?? p.category}</td>
                    <td className="px-5 py-3 text-right tabular-nums whitespace-nowrap">
                      {formatRupiah(p.price)}
                      {p.comparePrice && (
                        <div className="text-[11px] text-ink-soft line-through">{formatRupiah(p.comparePrice)}</div>
                      )}
                    </td>
                    <td className="px-5 py-3 text-right tabular-nums whitespace-nowrap">
                      {totalStock(p) === null ? (
                        <span className="text-ink-soft" title="Stok tidak dilacak">
                          Tak dilacak
                        </span>
                      ) : (
                        <span className={cn(isOut(p) && "text-brand font-medium", isLow(p) && "text-ink font-medium")}>
                          {totalStock(p)}
                        </span>
                      )}
                      {p.variants.length > 0 && (
                        <div className="text-[11px] text-ink-soft">{p.variants.length} varian</div>
                      )}
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex flex-wrap gap-1.5">
                        {p.isPublished ? <StatusPill tone="pos">Tayang</StatusPill> : <StatusPill tone="neutral">Draft</StatusPill>}
                        {isOut(p) && <StatusPill tone="neg">Habis</StatusPill>}
                        {isLow(p) && <StatusPill tone="warn">Menipis</StatusPill>}
                      </div>
                    </td>
                    <td className="px-5 py-3">
                      {confirming === p.id ? (
                        <div className="flex items-center justify-end gap-2 whitespace-nowrap">
                          <span className="text-[12px] text-ink-muted">Hapus permanen?</span>
                          <button
                            onClick={() => run(p.id, () => deleteProduct(p.id), `Gagal menghapus ${p.name}.`)}
                            disabled={pending}
                            className="h-9 px-3 bg-brand text-paper text-[12px] font-medium hover:bg-brand-ink"
                          >
                            Hapus
                          </button>
                          <button
                            onClick={() => setConfirming(null)}
                            className="h-9 px-3 border border-line text-[12px] hover:bg-bone"
                            autoFocus
                          >
                            Batal
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center justify-end gap-0.5">
                          <IconLink href={`/admin/products/${encodeURIComponent(p.id)}`} label={`Edit ${p.name}`}>
                            <Pencil className="h-3.5 w-3.5" />
                          </IconLink>
                          <IconButton
                            label={p.isPublished ? `Sembunyikan ${p.name}` : `Tayangkan ${p.name}`}
                            disabled={pending}
                            onClick={() =>
                              run(p.id, () => setProductPublished(p.id, !p.isPublished), `Gagal mengubah status ${p.name}.`)
                            }
                          >
                            {p.isPublished ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                          </IconButton>
                          <IconButton
                            label={`Hapus ${p.name}`}
                            disabled={pending}
                            className="hover:text-brand"
                            onClick={() => setConfirming(p.id)}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </IconButton>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-5 py-16 text-center text-ink-soft">
                    {products.length === 0 ? (
                      <>
                        <div className="font-display text-[18px] text-ink mb-1">Belum ada produk</div>
                        <Link href="/admin/products/new" className="link-underline text-ink hover:text-brand">
                          Tambah produk pertama
                        </Link>
                      </>
                    ) : (
                      <>
                        <div className="font-display text-[18px] text-ink mb-1">Tidak ada yang cocok</div>
                        <button
                          onClick={() => {
                            setQuery("");
                            setCategory("all");
                            setTab("all");
                          }}
                          className="link-underline text-ink hover:text-brand"
                        >
                          Reset filter
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="px-5 py-3 text-[12px] text-ink-soft border-t border-line">
          Menampilkan <span className="text-ink tabular-nums">{filtered.length}</span> dari{" "}
          <span className="tabular-nums">{products.length}</span> produk
        </div>
      </div>
    </div>
  );
}

const iconCls =
  "h-9 w-9 inline-flex items-center justify-center text-ink-soft hover:text-ink hover:bg-bone transition-colors disabled:opacity-40";

function IconLink({ href, label, children }: { href: string; label: string; children: React.ReactNode }) {
  return (
    <Link href={href} aria-label={label} title={label} className={iconCls}>
      {children}
    </Link>
  );
}

function IconButton({
  label,
  className,
  children,
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <button type="button" aria-label={label} title={label} className={cn(iconCls, className)} {...rest}>
      {children}
    </button>
  );
}

function SummaryCell({
  label,
  value,
  sub,
  tone,
}: {
  label: string;
  value: number;
  sub?: string;
  tone?: "warn" | "neg";
}) {
  return (
    <div className={cn("p-5", tone === "neg" ? "bg-brand-soft" : tone === "warn" ? "bg-peach/20" : "bg-paper")}>
      <div className="text-[10px] uppercase tracking-[0.22em] text-ink-soft font-medium">{label}</div>
      <div
        className={cn(
          "mt-2 font-display text-[26px] leading-none tracking-tight tabular-nums",
          tone === "neg" && "text-brand-ink",
        )}
      >
        {value}
      </div>
      {sub && <div className="mt-1.5 text-[12px] text-ink-soft">{sub}</div>}
    </div>
  );
}
