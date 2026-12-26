import Link from "next/link";
import { Plus, Tag } from "lucide-react";
import type { PromoCode } from "@prisma/client";
import { prisma } from "@/lib/db";
import { formatIDR } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { AdminPageHeader } from "@/components/admin/page-header";
import { StatusPill } from "@/components/admin/status-pill";
import { PromoEditor, type PromoDraft } from "@/components/admin/promo-editor";
import { setPromoActive } from "./actions";
import { requireAdmin } from "@/lib/admin-guard";

export const dynamic = "force-dynamic";
export const metadata = { title: "Diskon" };

const EMPTY: PromoDraft = {
  code: "",
  description: "",
  type: "FIXED",
  value: 0,
  maxDiscount: null,
  minSubtotal: 0,
  usageLimit: null,
  isActive: true,
  startsAt: "",
  endsAt: "",
};

// Dates are entered and shown as Jakarta calendar days.
const wibDay = (d: Date | null) =>
  d ? new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(d) : "";
const wibLabel = (d: Date) =>
  new Intl.DateTimeFormat("id-ID", { timeZone: "Asia/Jakarta", dateStyle: "medium" }).format(d);

function toDraft(p: PromoCode): PromoDraft {
  return {
    code: p.code,
    description: p.description,
    type: p.type,
    value: p.value,
    maxDiscount: p.maxDiscount,
    minSubtotal: p.minSubtotal,
    usageLimit: p.usageLimit,
    isActive: p.isActive,
    startsAt: wibDay(p.startsAt),
    endsAt: wibDay(p.endsAt),
  };
}

function status(p: PromoCode, now: Date) {
  if (!p.isActive) return { tone: "neutral" as const, label: "Nonaktif" };
  if (p.endsAt && p.endsAt <= now) return { tone: "neutral" as const, label: "Berakhir" };
  if (p.startsAt && p.startsAt > now) return { tone: "info" as const, label: "Terjadwal" };
  if (p.usageLimit !== null && p.usedCount >= p.usageLimit) return { tone: "warn" as const, label: "Kuota habis" };
  return { tone: "pos" as const, label: "Aktif" };
}

export default async function AdminDiscountsPage({
  searchParams,
}: {
  searchParams: { edit?: string; new?: string };
}) {
  await requireAdmin();
  const promos = await prisma.promoCode.findMany({ orderBy: [{ isActive: "desc" }, { createdAt: "desc" }] });
  const now = new Date();
  const editing = searchParams.edit ? promos.find((p) => p.code === searchParams.edit) : undefined;
  const creating = searchParams.new === "1";

  return (
    <div className="max-w-[1280px] mx-auto">
      <AdminPageHeader
        eyebrow="Studio · Commerce"
        title="Diskon"
        description="Kode promo yang dicek dan dihitung server saat checkout. Perubahan langsung berlaku."
        actions={
          <Button asChild size="sm" variant="primary" shape="square">
            <Link href="/admin/discounts?new=1">
              <Plus className="h-3.5 w-3.5" />
              Buat diskon
            </Link>
          </Button>
        }
      />

      {(creating || editing) && (
        <PromoEditor key={editing?.code ?? "new"} initial={editing ? toDraft(editing) : EMPTY} isNew={!editing} />
      )}

      {promos.length === 0 ? (
        <p className="py-16 text-center text-ink-soft">Belum ada kode promo.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 lg:gap-5">
          {promos.map((d) => {
            const s = status(d, now);
            const pct = d.usageLimit ? Math.round((d.usedCount / d.usageLimit) * 100) : null;
            const valueLabel =
              d.type === "PERCENT"
                ? `${d.value}% off${d.maxDiscount ? `, maks. ${formatIDR(d.maxDiscount)}` : ""}`
                : `Potongan ${formatIDR(d.value)}`;
            return (
              <article key={d.code} className="bg-paper border border-line p-5 lg:p-6">
                <div className="flex items-start justify-between gap-3">
                  <div className="h-10 w-10 inline-flex items-center justify-center bg-brand-tint text-brand">
                    <Tag className="h-4 w-4" strokeWidth={1.6} />
                  </div>
                  <StatusPill tone={s.tone}>{s.label}</StatusPill>
                </div>

                <div className="mt-4">
                  <div className="text-[10px] uppercase tracking-[0.22em] text-ink-soft font-medium">{valueLabel}</div>
                  <h3 className="mt-1 font-display text-[26px] tracking-tight tabular-nums">{d.code}</h3>
                  {d.description && (
                    <p className="mt-2 text-[13px] text-ink-soft leading-relaxed line-clamp-2">{d.description}</p>
                  )}
                  {d.minSubtotal > 0 && (
                    <p className="mt-1 text-[13px] text-ink-soft">Min. belanja {formatIDR(d.minSubtotal)}</p>
                  )}
                </div>

                <div className="mt-5">
                  <div className="flex items-center justify-between text-[11px] text-ink-soft mb-1.5 tabular-nums">
                    <span>
                      Terpakai <span className="text-ink">{d.usedCount}</span>
                      {d.usageLimit !== null ? ` / ${d.usageLimit}` : " · tanpa batas"}
                    </span>
                    {pct !== null && <span>{pct}%</span>}
                  </div>
                  {pct !== null && (
                    <div className="h-1 bg-bone overflow-hidden">
                      <div className="h-full bg-brand" style={{ width: `${Math.min(100, pct)}%` }} />
                    </div>
                  )}
                </div>

                <div className="mt-4 pt-4 border-t border-line flex items-center justify-between gap-3 text-[11px] text-ink-soft">
                  <span>
                    {d.endsAt ? (
                      <>
                        Berakhir <span className="text-ink tabular-nums">{wibLabel(d.endsAt)}</span>
                      </>
                    ) : (
                      "Tanpa tanggal berakhir"
                    )}
                  </span>
                  <span className="flex items-center gap-4">
                    <form action={setPromoActive.bind(null, d.code, !d.isActive)}>
                      <button type="submit" className="link-underline tap text-ink hover:text-brand">
                        {d.isActive ? "Nonaktifkan" : "Aktifkan"}
                      </button>
                    </form>
                    <Link href={`/admin/discounts?edit=${encodeURIComponent(d.code)}`} className="link-underline tap text-ink hover:text-brand">
                      Edit
                    </Link>
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
