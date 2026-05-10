import Link from "next/link";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AdminPageHeader } from "@/components/admin/page-header";
import { StatusPill } from "@/components/admin/status-pill";
import { banners } from "@/lib/data";

export const metadata = { title: "Banner" };

export default function AdminBannersPage() {
  return (
    <div className="max-w-[1280px] mx-auto">
      <AdminPageHeader
        eyebrow="Studio · Content"
        title="Banner"
        description="Atur banner promo dan editorial di beranda."
        actions={
          <Button size="sm" variant="primary" shape="square">
            <Plus className="h-3.5 w-3.5" />
            Tambah banner
          </Button>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {banners.map((b, i) => (
          <article
            key={i}
            className="bg-paper border border-line overflow-hidden group hover:border-ink/15 transition-colors"
          >
            <div className="aspect-[16/9] bg-bone overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={b.image}
                alt={b.title.id}
                className="h-full w-full object-cover transition-transform duration-700 ease-out-quart group-hover:scale-[1.02]"
              />
            </div>
            <div className="p-5 lg:p-6">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-[10px] uppercase tracking-[0.22em] text-ink-soft font-medium">
                    {b.eyebrow.id}
                  </div>
                  <h3 className="mt-1 font-display text-[20px] tracking-tight leading-tight">
                    {b.title.id}
                  </h3>
                  <p className="mt-2 text-[13px] text-ink-soft line-clamp-2">{b.body.id}</p>
                </div>
                <StatusPill tone="pos">Aktif</StatusPill>
              </div>

              <div className="mt-5 pt-4 border-t border-line flex items-center justify-between text-[12px] text-ink-soft">
                <span className="tabular-nums truncate max-w-[60%]">{b.ctaHref}</span>
                <div className="inline-flex items-center gap-1">
                  <Link
                    href="#"
                    className="h-7 px-2.5 inline-flex items-center gap-1 border border-line text-ink hover:bg-bone transition-colors"
                  >
                    <Pencil className="h-3 w-3" />
                    Edit
                  </Link>
                  <button
                    className="h-7 w-7 inline-flex items-center justify-center text-ink-soft hover:text-brand hover:bg-bone transition-colors"
                    aria-label="Delete"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
