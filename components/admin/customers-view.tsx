"use client";

import { useMemo, useState } from "react";
import { Download, Mail, Phone, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AdminPageHeader } from "@/components/admin/page-header";
import { StatusPill } from "@/components/admin/status-pill";
import { customers, formatRupiah } from "@/lib/admin-data";
import { cn } from "@/lib/utils";

export function CustomersView() {
  const [query, setQuery] = useState("");
  const [tier, setTier] = useState<"all" | "Member" | "Reguler" | "VIP">("all");

  const filtered = useMemo(() => {
    return customers.filter((c) => {
      if (tier !== "all" && c.tier !== tier) return false;
      if (query) {
        const q = query.toLowerCase();
        return (
          c.name.toLowerCase().includes(q) ||
          c.email.toLowerCase().includes(q) ||
          c.city.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [query, tier]);

  const totalSpend = customers.reduce((s, c) => s + c.lifetimeSpend, 0);
  const vipCount = customers.filter((c) => c.tier === "VIP").length;

  return (
    <div className="max-w-[1280px] mx-auto">
      <AdminPageHeader
        eyebrow="Studio · Audience"
        title="Pelanggan"
        description="Lihat profil pelanggan, riwayat pembelian, dan tingkat keanggotaan."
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
              Undang member
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-line border border-line mb-6">
        <SummaryCell label="Total pelanggan" value={String(customers.length)} />
        <SummaryCell label="VIP" value={String(vipCount)} />
        <SummaryCell label="Total LTV" value={formatRupiah(totalSpend)} small />
        <SummaryCell
          label="LTV rata-rata"
          value={formatRupiah(Math.round(totalSpend / customers.length))}
          small
        />
      </div>

      <div className="bg-paper border border-line">
        {/* Toolbar */}
        <div className="px-5 py-3 flex flex-wrap items-center gap-3 border-b border-line">
          <div className="relative flex-1 min-w-[220px] max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-ink-soft" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari nama, email, atau kota…"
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
            value={tier}
            onChange={(e) => setTier(e.target.value as "all" | "Member" | "Reguler" | "VIP")}
            className="h-9 px-3 bg-paper border border-line text-[13px] focus:outline-none focus:border-ink/30 transition-colors"
          >
            <option value="all">Semua tier</option>
            <option value="VIP">VIP</option>
            <option value="Reguler">Reguler</option>
            <option value="Member">Member</option>
          </select>
        </div>

        <div className="relative overflow-x-auto">
          <table className="w-full text-[13px]">
            <thead>
              <tr className="text-left text-[10px] uppercase tracking-[0.18em] text-ink-soft border-b border-line">
                <th className="font-medium px-5 py-3">Pelanggan</th>
                <th className="hidden md:table-cell font-medium px-5 py-3">Kontak</th>
                <th className="hidden md:table-cell font-medium px-5 py-3">Lokasi</th>
                <th className="hidden md:table-cell font-medium px-5 py-3 text-right">Pesanan</th>
                <th className="font-medium px-5 py-3 text-right">Total belanja</th>
                <th className="font-medium px-5 py-3">Tier</th>
                <th className="hidden md:table-cell font-medium px-5 py-3">Bergabung</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {filtered.map((c) => (
                <tr key={c.id} className="hover:bg-bone/40 transition-colors">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <div className="h-9 w-9 shrink-0 inline-flex items-center justify-center bg-brand-tint text-brand text-[11px] font-semibold">
                        {initials(c.name)}
                      </div>
                      <div className="min-w-0">
                        <div className="font-medium text-ink truncate max-w-[180px]">
                          {c.name}
                        </div>
                        <div className="text-[11px] text-ink-soft tabular-nums">
                          ID {c.id}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="hidden md:table-cell px-5 py-3">
                    <div className="inline-flex items-center gap-1.5 text-ink truncate max-w-[200px]">
                      <Mail className="h-3 w-3 text-ink-soft" />
                      {c.email}
                    </div>
                    <div className="inline-flex items-center gap-1.5 text-[11px] text-ink-soft tabular-nums">
                      <Phone className="h-3 w-3" />
                      {c.phone}
                    </div>
                  </td>
                  <td className="hidden md:table-cell px-5 py-3">
                    <div className="text-ink">{c.city}</div>
                    <div className="text-[11px] text-ink-soft truncate max-w-[180px]">
                      {c.province}
                    </div>
                  </td>
                  <td className="hidden md:table-cell px-5 py-3 text-right tabular-nums">{c.lifetimeOrders}</td>
                  <td className="px-5 py-3 text-right tabular-nums whitespace-nowrap">
                    {formatRupiah(c.lifetimeSpend)}
                  </td>
                  <td className="px-5 py-3">
                    <StatusPill
                      tone={c.tier === "VIP" ? "neg" : c.tier === "Reguler" ? "info" : "neutral"}
                    >
                      {c.tier}
                    </StatusPill>
                  </td>
                  <td className="hidden md:table-cell px-5 py-3 text-ink-soft tabular-nums whitespace-nowrap">
                    {c.joinedAt}
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-5 py-16 text-center text-ink-soft">
                    <div className="font-display text-[18px] text-ink mb-1">
                      Tidak ada pelanggan cocok
                    </div>
                    <div className="text-[13px]">Coba ubah pencarian atau filter tier.</div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="px-5 py-3 flex items-center justify-between text-[12px] text-ink-soft border-t border-line">
          <span>
            Menampilkan{" "}
            <span className="text-ink tabular-nums">{filtered.length}</span> dari{" "}
            <span className="tabular-nums">{customers.length}</span> pelanggan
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

function initials(name: string) {
  return name
    .split(" ")
    .slice(0, 2)
    .map((s) => s[0])
    .join("")
    .toUpperCase();
}

function SummaryCell({
  label,
  value,
  small,
}: {
  label: string;
  value: string;
  small?: boolean;
}) {
  return (
    <div className="bg-paper p-5">
      <div className="text-[10px] uppercase tracking-[0.22em] text-ink-soft font-medium">
        {label}
      </div>
      <div
        className={cn(
          "mt-2 font-display leading-none tracking-tight tabular-nums",
          small ? "text-[20px]" : "text-[26px]",
        )}
      >
        {value}
      </div>
    </div>
  );
}
