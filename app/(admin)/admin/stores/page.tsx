import Link from "next/link";
import { MapPin, Phone, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AdminPageHeader } from "@/components/admin/page-header";
import { stores } from "@/lib/data";
import { assetUrl } from "@/lib/assets";

export const metadata = { title: "Toko Offline" };

export default function AdminStoresPage() {
  return (
    <div className="max-w-[1280px] mx-auto">
      <AdminPageHeader
        eyebrow="Studio · Content"
        title="Toko Offline"
        description="Daftar mitra ritel yang menyediakan produk Prettywell."
        actions={
          <Button size="sm" variant="primary" shape="square">
            <Plus className="h-3.5 w-3.5" />
            Tambah toko
          </Button>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {stores.map((s) => (
          <article
            key={s.name + s.city}
            className="bg-paper border border-line overflow-hidden flex flex-col"
          >
            <div className="aspect-[4/3] bg-bone overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={assetUrl(s.image)} alt={s.name} className="h-full w-full object-cover" />
            </div>
            <div className="p-5 flex-1 flex flex-col">
              <div className="text-[10px] uppercase tracking-[0.22em] text-ink-soft font-medium">
                {s.region}
              </div>
              <h3 className="mt-1 font-display text-[20px] tracking-tight leading-tight">
                {s.name}
              </h3>
              <div className="mt-3 flex items-start gap-2 text-[12px] text-ink-soft">
                <MapPin className="h-3.5 w-3.5 mt-0.5 shrink-0" />
                <p className="leading-relaxed">{s.address}</p>
              </div>
              <div className="mt-2 inline-flex items-center gap-2 text-[12px] text-ink-soft">
                <Phone className="h-3 w-3" />
                <span className="tabular-nums">{s.phone}</span>
              </div>
              <div className="mt-auto pt-4 border-t border-line flex items-center justify-between text-[12px]">
                <span className="text-ink-soft">{s.city}</span>
                <Link href="#" className="link-underline tap text-ink hover:text-brand">
                  Edit detail
                </Link>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
