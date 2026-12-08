"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, Eye, EyeOff, Pencil, Plus, Trash2 } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/page-header";
import { StatusPill } from "@/components/admin/status-pill";
import { deleteBanner, moveBanner, setBannerActive } from "@/app/(admin)/admin/banners/actions";
import { cn } from "@/lib/utils";

export type BannerRow = {
  id: string;
  eyebrow: string;
  title: string;
  ctaHref: string;
  imageUrl: string;
  isActive: boolean;
};

export function BannersView({ banners }: { banners: BannerRow[] }) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [confirming, setConfirming] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [, start] = useTransition();
  const liveId = banners.find((b) => b.isActive)?.id;

  function run(id: string, fn: () => Promise<void>) {
    setBusy(id);
    setError("");
    start(async () => {
      try {
        await fn();
        router.refresh();
      } catch {
        setError("Perubahan gagal disimpan. Coba lagi.");
      } finally {
        setBusy(null);
        setConfirming(null);
      }
    });
  }

  return (
    <div className="max-w-[1100px] mx-auto">
      <AdminPageHeader
        eyebrow="Studio · Konten"
        title="Banner"
        description="Banner aktif paling atas tampil di beranda. Atur urutan untuk menggilir kampanye tanpa menghapus yang lama."
        actions={
          <Link
            href="/admin/banners/new"
            className="inline-flex h-11 items-center gap-1.5 bg-ink px-4 text-[13px] font-medium text-paper transition-colors hover:bg-brand"
          >
            <Plus className="h-3.5 w-3.5" />
            Tambah banner
          </Link>
        }
      />

      {error && (
        <p role="alert" className="mb-4 bg-brand-soft px-4 py-3 text-sm text-brand-ink">
          {error}
        </p>
      )}

      {banners.length === 0 ? (
        <div className="border border-dashed border-line px-6 py-16 text-center">
          <p className="font-display text-xl">Belum ada banner</p>
          <p className="mt-1 text-sm text-ink-soft">Tanpa banner aktif, bagian ini disembunyikan dari beranda.</p>
          <Link href="/admin/banners/new" className="mt-4 inline-block link-underline text-ink hover:text-brand">
            Buat banner pertama
          </Link>
        </div>
      ) : (
        <ol className="border border-line bg-paper divide-y divide-line">
          {banners.map((b, i) => {
            const live = b.id === liveId;
            return (
              <li
                key={b.id}
                className={cn(
                  "grid grid-cols-[auto_1fr] items-center gap-x-5 gap-y-3 p-4 sm:grid-cols-[auto_auto_1fr_auto] sm:p-5",
                  busy === b.id && "opacity-50",
                  live && "bg-brand-tint/50",
                )}
              >
                <div className="flex flex-col">
                  <IconBtn label="Naikkan" disabled={i === 0 || !!busy} onClick={() => run(b.id, () => moveBanner(b.id, -1))}>
                    <ArrowUp className="h-3.5 w-3.5" />
                  </IconBtn>
                  <IconBtn
                    label="Turunkan"
                    disabled={i === banners.length - 1 || !!busy}
                    onClick={() => run(b.id, () => moveBanner(b.id, 1))}
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </IconBtn>
                </div>
                <div className="h-20 w-20 overflow-hidden bg-bone sm:h-24 sm:w-24">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={b.imageUrl} alt="" className={cn("h-full w-full object-cover", !b.isActive && "grayscale opacity-70")} />
                </div>
                <div className="col-span-2 min-w-0 sm:col-span-1">
                  <div className="flex flex-wrap items-center gap-2">
                    {live ? (
                      <StatusPill tone="info">Tampil di beranda</StatusPill>
                    ) : b.isActive ? (
                      <StatusPill tone="pos">Aktif, antre</StatusPill>
                    ) : (
                      <StatusPill tone="neutral">Nonaktif</StatusPill>
                    )}
                    {b.eyebrow && <span className="text-[11px] uppercase tracking-[0.16em] text-ink-soft">{b.eyebrow}</span>}
                  </div>
                  <Link
                    href={`/admin/banners/${b.id}`}
                    className="mt-1.5 block font-display text-xl leading-tight tracking-tight whitespace-pre-line hover:text-brand"
                  >
                    {b.title}
                  </Link>
                  <div className="mt-1 truncate text-[12px] text-ink-soft font-mono">{b.ctaHref}</div>
                </div>
                <div className="col-span-2 flex items-center justify-end gap-1 sm:col-span-1">
                  {confirming === b.id ? (
                    <>
                      <span className="text-[12px] text-ink-muted mr-1">Hapus permanen?</span>
                      <button
                        onClick={() => run(b.id, () => deleteBanner(b.id))}
                        className="h-9 px-3 bg-brand text-paper text-[12px] font-medium hover:bg-brand-ink"
                      >
                        Hapus
                      </button>
                      <button autoFocus onClick={() => setConfirming(null)} className="h-9 px-3 border border-line text-[12px] hover:bg-bone">
                        Batal
                      </button>
                    </>
                  ) : (
                    <>
                      <Link
                        href={`/admin/banners/${b.id}`}
                        className="inline-flex h-9 items-center gap-1.5 border border-line px-3 text-[12px] hover:bg-bone"
                      >
                        <Pencil className="h-3 w-3" />
                        Edit
                      </Link>
                      <IconBtn
                        label={b.isActive ? "Nonaktifkan" : "Aktifkan"}
                        disabled={!!busy}
                        onClick={() => run(b.id, () => setBannerActive(b.id, !b.isActive))}
                      >
                        {b.isActive ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                      </IconBtn>
                      <IconBtn label="Hapus" className="hover:text-brand" disabled={!!busy} onClick={() => setConfirming(b.id)}>
                        <Trash2 className="h-3.5 w-3.5" />
                      </IconBtn>
                    </>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}

function IconBtn({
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
        "inline-flex h-9 w-9 items-center justify-center text-ink-soft transition-colors hover:bg-bone hover:text-ink disabled:opacity-30 disabled:hover:bg-transparent",
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
}
