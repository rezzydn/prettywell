"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Download, MoreHorizontal, Pencil, Plus, Search, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AdminPageHeader } from "@/components/admin/page-header";
import { StatusPill } from "@/components/admin/status-pill";
import { categories, products } from "@/lib/data";
import { formatRupiah } from "@/lib/admin-data";
import { cn } from "@/lib/utils";

type StockTab = "all" | "low" | "out";

export function ProductsView() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [stockTab, setStockTab] = useState<StockTab>("all");

  // Pseudo-stock per product based on id hash for deterministic display
  const stockOf = (id: string) => {
    const n = id.charCodeAt(id.length - 1) + parseInt(id.replace(/\D/g, "") || "0", 10);
    if (n % 7 === 0) return 0;
    if (n % 5 === 0) return 4 + (n % 5);
    return 18 + (n % 60);
  };

  const filtered = useMemo(() => {
    return products
      .map((p) => ({ ...p, stock: stockOf(p.id) }))
      .filter((p) => {
        if (category !== "all" && p.category !== category) return false;
        if (stockTab === "low" && (p.stock <= 0 || p.stock > 10)) return false;
        if (stockTab === "out" && p.stock > 0) return false;
        if (query) {
          const q = query.toLowerCase();
          return (
            p.name.toLowerCase().includes(q) ||
            p.slug.toLowerCase().includes(q) ||
            p.id.toLowerCase().includes(q)
          );
        }
        return true;
      });
  }, [query, category, stockTab]);

  const totals = useMemo(
    () => ({
      all: products.length,
      low: products.filter((p) => {
        const s = stockOf(p.id);
        return s > 0 && s <= 10;
      }).length,
      out: products.filter((p) => stockOf(p.id) === 0).length,
    }),
    [],
  );

  const tabs: { key: StockTab; label: string; count: number }[] = [
    { key: "all", label: "Semua", count: totals.all },
    { key: "low", label: "Stok menipis", count: totals.low },
    { key: "out", label: "Habis", count: totals.out },
  ];

  return (
    <div className="max-w-[1280px] mx-auto">
      <AdminPageHeader
        eyebrow="Studio · Commerce"
        title="Produk"
        description="Kelola katalog, harga, stok, dan visibilitas produk."
        actions={
          <>
            <button
              type="button"
              className="inline-flex h-9 items-center gap-1.5 px-3 border border-line text-[13px] text-ink-soft hover:text-ink hover:bg-bone transition-colors"
            >
              <Download className="h-3.5 w-3.5" />
              Ekspor
            </button>
            <Button size="sm" variant="primary" shape="square">
              <Plus className="h-3.5 w-3.5" />
              Tambah produk
            </Button>
          </>
        }
      />

      {/* Summary strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-line border border-line mb-6">
        <SummaryCell label="Total produk" value={String(products.length)} />
        <SummaryCell label="Kategori aktif" value={String(categories.length)} />
        <SummaryCell label="Stok menipis" value={String(totals.low)} accent="warn" />
        <SummaryCell label="Stok habis" value={String(totals.out)} accent="neg" />
      </div>

      <div className="bg-paper border border-line">
        {/* Tabs */}
        <div className="flex items-center border-b border-line overflow-x-auto scrollbar-hide">
          {tabs.map((t) => {
            const active = stockTab === t.key;
            return (
              <button
                key={t.key}
                onClick={() => setStockTab(t.key)}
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

        {/* Toolbar */}
        <div className="px-5 py-3 flex flex-wrap items-center gap-3 border-b border-line">
          <div className="relative flex-1 min-w-[220px] max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-ink-soft" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari nama, slug, atau ID produk…"
              className="w-full h-9 pl-9 pr-3 bg-paper border border-line text-[13px] focus:outline-none focus:border-ink/30 transition-colors"
            />
            {query && (
              <button
                onClick={() => setQuery("")}
                className="absolute right-2 top-1/2 -translate-y-1/2 h-5 w-5 inline-flex items-center justify-center text-ink-soft hover:text-ink"
                aria-label="Clear search"
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </div>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="h-9 px-3 bg-paper border border-line text-[13px] focus:outline-none focus:border-ink/30 transition-colors"
          >
            <option value="all">Semua kategori</option>
            {categories.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name.id}
              </option>
            ))}
          </select>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-[13px]">
            <thead>
              <tr className="text-left text-[10px] uppercase tracking-[0.18em] text-ink-soft border-b border-line">
                <th className="font-medium px-5 py-3">Produk</th>
                <th className="font-medium px-5 py-3">Kategori</th>
                <th className="font-medium px-5 py-3">Slug</th>
                <th className="font-medium px-5 py-3 text-right">Harga</th>
                <th className="font-medium px-5 py-3 text-right">Stok</th>
                <th className="font-medium px-5 py-3">Status</th>
                <th className="font-medium px-5 py-3 w-24" />
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {filtered.map((p) => {
                const cat = categories.find((c) => c.slug === p.category);
                const tone =
                  p.stock === 0 ? "neg" : p.stock <= 10 ? "warn" : "pos";
                const label =
                  p.stock === 0 ? "Habis" : p.stock <= 10 ? "Menipis" : "Tersedia";
                return (
                  <tr key={p.id} className="hover:bg-bone/40 transition-colors group">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <div className="h-12 w-12 shrink-0 bg-bone overflow-hidden">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={p.images[0]}
                            alt={p.name}
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <div className="font-medium text-ink truncate max-w-[260px]">
                            {p.name}
                          </div>
                          <div className="text-[11px] text-ink-soft mt-0.5 tabular-nums">
                            ID {p.id} · {p.size}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-ink-muted">
                      {cat?.name.id ?? p.category}
                    </td>
                    <td className="px-5 py-3 text-ink-soft tabular-nums truncate max-w-[180px]">
                      /{p.slug}
                    </td>
                    <td className="px-5 py-3 text-right tabular-nums">
                      {formatRupiah(p.price)}
                      {p.comparePrice && (
                        <div className="text-[11px] text-ink-soft line-through tabular-nums">
                          {formatRupiah(p.comparePrice)}
                        </div>
                      )}
                    </td>
                    <td className="px-5 py-3 text-right tabular-nums">
                      <span className={cn(p.stock === 0 && "text-brand", p.stock > 0 && p.stock <= 10 && "text-ink-muted")}>
                        {p.stock}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <StatusPill tone={tone}>{label}</StatusPill>
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-1 justify-end">
                        <Link
                          href={`/products/${p.slug}`}
                          target="_blank"
                          className="h-7 w-7 inline-flex items-center justify-center text-ink-soft hover:text-ink hover:bg-bone transition-colors"
                          aria-label="View"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </Link>
                        <button
                          className="h-7 w-7 inline-flex items-center justify-center text-ink-soft hover:text-brand hover:bg-bone transition-colors"
                          aria-label="Delete"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          className="h-7 w-7 inline-flex items-center justify-center text-ink-soft hover:text-ink hover:bg-bone transition-colors"
                          aria-label="More"
                        >
                          <MoreHorizontal className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-5 py-16 text-center text-ink-soft">
                    <div className="font-display text-[18px] text-ink mb-1">Tidak ada produk</div>
                    <div className="text-[13px]">
                      Coba ubah filter atau{" "}
                      <button
                        onClick={() => {
                          setQuery("");
                          setCategory("all");
                          setStockTab("all");
                        }}
                        className="link-underline text-ink hover:text-brand"
                      >
                        reset semua
                      </button>
                      .
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div className="px-5 py-3 flex items-center justify-between text-[12px] text-ink-soft border-t border-line">
          <span>
            Menampilkan{" "}
            <span className="text-ink tabular-nums">{filtered.length}</span> dari{" "}
            <span className="tabular-nums">{products.length}</span> produk
          </span>
          <div className="inline-flex items-center gap-1">
            <button className="h-7 px-2.5 border border-line hover:bg-bone transition-colors">
              ←
            </button>
            <span className="px-2 tabular-nums">1 / 1</span>
            <button className="h-7 px-2.5 border border-line hover:bg-bone transition-colors">
              →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function SummaryCell({
  label,
  value,
  accent,
}: {
  label: string;
  value: string;
  accent?: "warn" | "neg";
}) {
  return (
    <div className="bg-paper p-5">
      <div className="text-[10px] uppercase tracking-[0.22em] text-ink-soft font-medium">
        {label}
      </div>
      <div
        className={cn(
          "mt-2 font-display text-[26px] leading-none tracking-tight tabular-nums",
          accent === "warn" && "text-ink",
          accent === "neg" && "text-brand",
        )}
      >
        {value}
      </div>
    </div>
  );
}
