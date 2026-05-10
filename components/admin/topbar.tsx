"use client";

import { Bell, Command, Search } from "lucide-react";
import { usePathname } from "next/navigation";
import Link from "next/link";

const labelMap: Record<string, string> = {
  admin: "Studio",
  orders: "Pesanan",
  products: "Produk",
  customers: "Pelanggan",
  discounts: "Diskon",
  banners: "Banner",
  stores: "Toko Offline",
  concerns: "Concerns",
  settings: "Pengaturan",
};

export function AdminTopbar() {
  const pathname = usePathname();
  const segments = pathname.split("/").filter(Boolean);

  return (
    <header className="sticky top-0 z-30 h-16 bg-paper/90 backdrop-blur supports-[backdrop-filter]:bg-paper/75 border-b border-line">
      <div className="h-full px-6 lg:px-8 flex items-center gap-4">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="hidden md:flex items-center text-[13px] text-ink-soft min-w-0">
          {segments.map((seg, i) => {
            const path = "/" + segments.slice(0, i + 1).join("/");
            const isLast = i === segments.length - 1;
            return (
              <span key={path} className="inline-flex items-center min-w-0">
                {i > 0 && <span className="mx-2 text-ink-soft/50">/</span>}
                {isLast ? (
                  <span className="text-ink font-medium truncate">
                    {labelMap[seg] ?? capitalize(seg)}
                  </span>
                ) : (
                  <Link
                    href={path}
                    className="hover:text-ink truncate transition-colors"
                  >
                    {labelMap[seg] ?? capitalize(seg)}
                  </Link>
                )}
              </span>
            );
          })}
        </nav>

        {/* Search (cmd+k) */}
        <div className="ml-auto flex items-center gap-3">
          <button
            type="button"
            className="hidden md:inline-flex items-center gap-2 h-9 pl-3 pr-2 min-w-[260px] bg-bone/60 hover:bg-bone border border-line text-[13px] text-ink-soft transition-colors"
          >
            <Search className="h-3.5 w-3.5" />
            <span className="flex-1 text-left">Cari pesanan, produk, pelanggan…</span>
            <kbd className="inline-flex items-center gap-0.5 text-[10px] tracking-wider text-ink-soft/70 bg-paper px-1.5 py-0.5 border border-line">
              <Command className="h-3 w-3" />K
            </kbd>
          </button>

          <button
            type="button"
            className="md:hidden h-9 w-9 inline-flex items-center justify-center text-ink hover:bg-bone transition-colors"
            aria-label="Search"
          >
            <Search className="h-4 w-4" />
          </button>

          {/* Notifications */}
          <button
            type="button"
            className="relative h-9 w-9 inline-flex items-center justify-center text-ink hover:bg-bone transition-colors"
            aria-label="Notifications"
          >
            <Bell className="h-4 w-4" />
            <span className="absolute top-2 right-2 h-1.5 w-1.5 bg-peach rounded-full" />
          </button>

          {/* View site */}
          <Link
            href="/"
            className="hidden md:inline-flex items-center gap-1.5 h-9 px-3 text-[12px] text-ink-soft hover:text-ink hover:bg-bone transition-colors border border-line"
          >
            Lihat situs
          </Link>
        </div>
      </div>
    </header>
  );
}

function capitalize(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
