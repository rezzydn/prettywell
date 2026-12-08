"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowDownUp,
  Download,
  Filter,
  MoreHorizontal,
  Search,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { AdminPageHeader } from "@/components/admin/page-header";
import { StatusPill } from "@/components/admin/status-pill";
import {
  formatRupiah,
  orders as allOrders,
  orderStatusLabel,
  type OrderStatus,
} from "@/lib/admin-data";
import { cn } from "@/lib/utils";

const TABS: { key: "all" | OrderStatus; label: string }[] = [
  { key: "all", label: "Semua" },
  { key: "unpaid", label: "Belum Bayar" },
  { key: "pending", label: "Pending" },
  { key: "paid", label: "Terbayar" },
  { key: "shipped", label: "Dikirim" },
  { key: "completed", label: "Selesai" },
  { key: "cancelled", label: "Dibatalkan" },
];

export function OrdersView() {
  const [tab, setTab] = useState<(typeof TABS)[number]["key"]>("all");
  const [query, setQuery] = useState("");
  const [channel, setChannel] = useState<"all" | "Direct" | "Tokopedia" | "Shopee" | "TikTok">(
    "all",
  );
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const filtered = useMemo(() => {
    return allOrders.filter((o) => {
      if (tab !== "all" && o.status !== tab) return false;
      if (channel !== "all" && o.channel !== channel) return false;
      if (query) {
        const q = query.toLowerCase();
        return (
          o.number.toLowerCase().includes(q) ||
          o.customer.name.toLowerCase().includes(q) ||
          o.customer.email.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [tab, channel, query]);

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: allOrders.length };
    for (const t of TABS) {
      if (t.key === "all") continue;
      c[t.key] = allOrders.filter((o) => o.status === t.key).length;
    }
    return c;
  }, []);

  const allSelected = filtered.length > 0 && filtered.every((o) => selected.has(o.id));
  const toggleAll = () => {
    if (allSelected) setSelected(new Set());
    else setSelected(new Set(filtered.map((o) => o.id)));
  };
  const toggleOne = (id: string) => {
    const next = new Set(selected);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelected(next);
  };

  return (
    <div className="max-w-[1280px] mx-auto">
      <AdminPageHeader
        eyebrow="Studio · Commerce"
        title="Pesanan"
        description="Kelola, pantau, dan tindak lanjuti pesanan dari semua kanal penjualan."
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
              Pesanan baru
            </Button>
          </>
        }
      />

      {/* Status tabs */}
      <div className="bg-paper border border-line">
        <div className="relative overflow-x-auto scrollbar-hide">
          <div className="flex items-center min-w-max border-b border-line">
            {TABS.map((t) => {
              const active = tab === t.key;
              const count = counts[t.key] ?? 0;
              return (
                <button
                  key={t.key}
                  onClick={() => setTab(t.key)}
                  className={cn(
                    "relative h-12 px-5 inline-flex items-center gap-2 text-[13px] transition-colors",
                    active ? "text-ink" : "text-ink-soft hover:text-ink",
                  )}
                >
                  <span>{t.label}</span>
                  <span
                    className={cn(
                      "inline-flex items-center justify-center min-w-[20px] h-[18px] px-1 text-[10px] tabular-nums font-medium",
                      active ? "bg-ink text-paper" : "bg-bone text-ink-soft",
                    )}
                  >
                    {count}
                  </span>
                  {active && (
                    <span className="absolute left-0 right-0 -bottom-px h-[2px] bg-ink" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Toolbar */}
        <div className="px-5 py-3 flex flex-wrap items-center gap-3 border-b border-line">
          <div className="relative flex-1 min-w-[220px] max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-ink-soft" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari nomor, pelanggan, email…"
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
            value={channel}
            onChange={(e) =>
              setChannel(e.target.value as "all" | "Direct" | "Tokopedia" | "Shopee" | "TikTok")
            }
            className="h-9 px-3 bg-paper border border-line text-[13px] focus:outline-none focus:border-ink/30 transition-colors"
          >
            <option value="all">Semua kanal</option>
            <option value="Direct">Direct</option>
            <option value="Tokopedia">Tokopedia</option>
            <option value="Shopee">Shopee</option>
            <option value="TikTok">TikTok</option>
          </select>

          <button
            type="button"
            className="inline-flex h-9 items-center gap-1.5 px-3 border border-line text-[12px] text-ink-soft hover:text-ink hover:bg-bone transition-colors"
          >
            <Filter className="h-3.5 w-3.5" />
            Lebih banyak filter
          </button>

          <div className="ml-auto inline-flex items-center gap-2 text-[12px] text-ink-soft">
            <button
              type="button"
              className="inline-flex h-9 items-center gap-1.5 px-3 border border-line hover:text-ink hover:bg-bone transition-colors"
            >
              <ArrowDownUp className="h-3.5 w-3.5" />
              Terbaru
            </button>
          </div>
        </div>

        {/* Bulk action bar (visible when selection > 0) */}
        {selected.size > 0 && (
          <div className="px-5 py-2.5 flex items-center gap-3 bg-brand text-paper text-[12px]">
            <span className="tabular-nums font-medium">{selected.size} terpilih</span>
            <span className="opacity-50">·</span>
            <button className="hover:underline">Tandai diproses</button>
            <span className="opacity-50">·</span>
            <button className="hover:underline">Cetak invoice</button>
            <span className="opacity-50">·</span>
            <button className="hover:underline">Ekspor</button>
            <button
              onClick={() => setSelected(new Set())}
              className="ml-auto opacity-70 hover:opacity-100"
              aria-label="Clear selection"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {/* Phones: stacked rows */}
        <ul className="md:hidden divide-y divide-line">
          {filtered.map((o) => {
            const lbl = orderStatusLabel[o.status];
            const isSel = selected.has(o.id);
            return (
              <li key={o.id} className={cn("flex gap-3 px-4 py-4", isSel && "bg-brand-tint")}>
                <label className="-ml-2 -mt-2 inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center">
                  <input
                    type="checkbox"
                    checked={isSel}
                    onChange={() => toggleOne(o.id)}
                    aria-label={`Pilih ${o.number}`}
                    className="h-4 w-4 accent-ink"
                  />
                </label>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <span className="font-medium tabular-nums whitespace-nowrap">{o.number}</span>
                    <span className="font-medium tabular-nums whitespace-nowrap">{formatRupiah(o.total)}</span>
                  </div>
                  <div className="mt-0.5 truncate text-[13px] text-ink">{o.customer.name}</div>
                  <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-ink-soft">
                    <StatusPill tone={lbl.tone}>{lbl.id}</StatusPill>
                    <span>{o.channel}</span>
                    <span aria-hidden>·</span>
                    <span>{o.items} item</span>
                    <span aria-hidden>·</span>
                    <span className="tabular-nums">{o.placedAt}</span>
                  </div>
                </div>
              </li>
            );
          })}
          {filtered.length === 0 && (
            <li className="px-5 py-16 text-center text-ink-soft">
              <div className="font-display text-[18px] text-ink mb-1">Tidak ada hasil</div>
              <div className="text-[13px]">Coba ubah filter atau kata kunci pencarian.</div>
            </li>
          )}
        </ul>

        {/* Table */}
        <div className="hidden md:block relative overflow-x-auto">
          <table className="w-full text-[13px]">
            <thead>
              <tr className="text-left text-[10px] uppercase tracking-[0.18em] text-ink-soft border-b border-line">
                <th className="px-5 py-3 w-10">
                  <label className="-m-3 inline-flex h-11 w-11 cursor-pointer items-center justify-center">
                    <input
                      type="checkbox"
                      checked={allSelected}
                      onChange={toggleAll}
                      aria-label="Pilih semua"
                      className="h-4 w-4 accent-ink"
                    />
                  </label>
                </th>
                <th className="font-medium px-5 py-3">Pesanan</th>
                <th className="font-medium px-5 py-3">Pelanggan</th>
                <th className="font-medium px-5 py-3">Kanal</th>
                <th className="font-medium px-5 py-3">Status</th>
                <th className="font-medium px-5 py-3 text-right">Total</th>
                <th className="font-medium px-5 py-3">Waktu</th>
                <th className="font-medium px-5 py-3 w-10" />
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {filtered.map((o) => {
                const lbl = orderStatusLabel[o.status];
                const isSel = selected.has(o.id);
                return (
                  <tr
                    key={o.id}
                    className={cn(
                      "transition-colors group",
                      isSel ? "bg-brand-tint" : "hover:bg-bone/40",
                    )}
                  >
                    <td className="px-5 py-3">
                      <label className="-m-3 inline-flex h-11 w-11 cursor-pointer items-center justify-center">
                        <input
                          type="checkbox"
                          checked={isSel}
                          onChange={() => toggleOne(o.id)}
                          aria-label={`Pilih ${o.number}`}
                          className="h-4 w-4 accent-ink"
                        />
                      </label>
                    </td>
                    <td className="px-5 py-3">
                      <Link
                        href={`/admin/orders`}
                        className="tap font-medium text-ink hover:text-brand tabular-nums whitespace-nowrap"
                      >
                        {o.number}
                      </Link>
                      <div className="text-[11px] text-ink-soft mt-0.5 tabular-nums">
                        {o.items} item
                      </div>
                    </td>
                    <td className="px-5 py-3">
                      <div className="text-ink truncate max-w-[200px]">{o.customer.name}</div>
                      <div className="text-[11px] text-ink-soft truncate max-w-[220px]">
                        {o.customer.email} · {o.customer.city}
                      </div>
                    </td>
                    <td className="px-5 py-3">
                      <span className="text-[12px] text-ink-muted">{o.channel}</span>
                    </td>
                    <td className="px-5 py-3">
                      <StatusPill tone={lbl.tone}>{lbl.id}</StatusPill>
                    </td>
                    <td className="px-5 py-3 text-right tabular-nums whitespace-nowrap">
                      {formatRupiah(o.total)}
                    </td>
                    <td className="px-5 py-3 text-ink-soft tabular-nums whitespace-nowrap">
                      {o.placedAt}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <button
                        className="h-9 w-9 inline-flex items-center justify-center text-ink-soft hover:text-ink hover:bg-bone transition-colors"
                        aria-label="Aksi pesanan"
                      >
                        <MoreHorizontal className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-5 py-16 text-center text-ink-soft">
                    <div className="font-display text-[18px] text-ink mb-1">Tidak ada hasil</div>
                    <div className="text-[13px]">Coba ubah filter atau kata kunci pencarian.</div>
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
            <span className="tabular-nums">{allOrders.length}</span> pesanan
          </span>
          <div className="inline-flex items-center gap-1">
            <button className="h-9 min-w-9 px-2.5 border border-line hover:bg-bone transition-colors">
              ←
            </button>
            <span className="px-2 tabular-nums">1 / 1</span>
            <button className="h-9 min-w-9 px-2.5 border border-line hover:bg-bone transition-colors">
              →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
