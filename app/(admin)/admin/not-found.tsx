import Link from "next/link";

export const metadata = { title: "Tidak ditemukan" };

export default function AdminNotFound() {
  return (
    <div className="max-w-[860px] mx-auto py-16">
      <p className="text-[10px] uppercase tracking-[0.22em] text-ink-soft font-medium">Studio · 404</p>
      <h1 className="mt-3 font-display text-3xl tracking-tight">Halaman atau data ini tidak ada.</h1>
      <p className="mt-3 text-[14px] text-ink-muted">Mungkin sudah dihapus, atau link-nya salah. Kembali ke dashboard dan cari dari sana.</p>
      <Link href="/admin" className="mt-6 inline-flex h-9 items-center bg-brand px-4 text-[13px] text-paper hover:bg-brand-ink">
        Ke dashboard
      </Link>
    </div>
  );
}
