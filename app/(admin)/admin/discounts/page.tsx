import Link from "next/link";
import { Plus, Tag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AdminPageHeader } from "@/components/admin/page-header";
import { StatusPill } from "@/components/admin/status-pill";
import { discounts, formatRupiah } from "@/lib/admin-data";

export const metadata = { title: "Diskon" };

export default function AdminDiscountsPage() {
  return (
    <div className="max-w-[1280px] mx-auto">
      <AdminPageHeader
        eyebrow="Studio · Commerce"
        title="Diskon"
        description="Kelola kode kupon, ongkir subsidi, dan promo khusus."
        actions={
          <Button size="sm" variant="primary" shape="square">
            <Plus className="h-3.5 w-3.5" />
            Buat diskon
          </Button>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 lg:gap-5">
        {discounts.map((d) => {
          const pct = Math.round((d.used / d.cap) * 100);
          const valueLabel =
            d.type === "percent"
              ? `${d.value}% off`
              : d.type === "shipping"
                ? `Subsidi ${formatRupiah(d.value)}`
                : `Diskon ${formatRupiah(d.value)}`;
          return (
            <article
              key={d.id}
              className="bg-paper border border-line p-5 lg:p-6 group hover:border-ink/15 transition-colors"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="h-10 w-10 inline-flex items-center justify-center bg-brand-tint text-brand">
                  <Tag className="h-4 w-4" strokeWidth={1.6} />
                </div>
                <StatusPill tone={d.active ? "pos" : "neutral"}>
                  {d.active ? "Aktif" : "Berakhir"}
                </StatusPill>
              </div>

              <div className="mt-4">
                <div className="text-[10px] uppercase tracking-[0.22em] text-ink-soft font-medium">
                  {valueLabel}
                </div>
                <h3 className="mt-1 font-display text-[26px] tracking-tight tabular-nums">
                  {d.code}
                </h3>
                <p className="mt-2 text-[13px] text-ink-soft leading-relaxed line-clamp-2">
                  {d.description}
                </p>
              </div>

              <div className="mt-5">
                <div className="flex items-center justify-between text-[11px] text-ink-soft mb-1.5 tabular-nums">
                  <span>
                    Terpakai <span className="text-ink">{d.used}</span> / {d.cap}
                  </span>
                  <span>{pct}%</span>
                </div>
                <div className="h-1 bg-bone overflow-hidden">
                  <div
                    className={"h-full bg-brand transition-[width]"}
                    style={{ width: `${Math.min(100, pct)}%` }}
                  />
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-line flex items-center justify-between text-[11px] text-ink-soft">
                <span>
                  Berakhir <span className="text-ink tabular-nums">{d.expiresAt}</span>
                </span>
                <Link href="#" className="link-underline text-ink hover:text-brand">
                  Edit
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
