"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function AdminError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("[admin] page error", error);
  }, [error]);
  return (
    <div className="max-w-[860px] mx-auto py-16">
      <p className="text-[10px] uppercase tracking-[0.22em] text-ink-soft font-medium">Studio · Error</p>
      <h1 className="mt-3 font-display text-3xl tracking-tight">Halaman ini gagal dimuat.</h1>
      <p className="mt-3 text-[14px] text-ink-muted">
        Biasanya karena koneksi ke database sedang lambat. Coba lagi sebentar. Tidak ada data yang hilang.
      </p>
      <div className="mt-6 flex items-center gap-4">
        <button type="button" onClick={reset} className="inline-flex h-9 items-center bg-brand px-4 text-[13px] text-paper hover:bg-brand-ink">
          Coba lagi
        </button>
        <Link href="/admin" className="text-[13px] text-ink-muted hover:text-ink">
          Ke dashboard
        </Link>
      </div>
      {error.digest && <p className="mt-8 text-[11px] text-ink-soft tabular-nums">Kode error: {error.digest}</p>}
    </div>
  );
}
