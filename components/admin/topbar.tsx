"use client";

import { useState } from "react";
import { Bell, LogOut, Menu } from "lucide-react";
import { logout } from "@/app/(admin-auth)/admin/login/actions";
import { usePathname } from "next/navigation";
import Link from "next/link";
import type { NavCounts } from "@/lib/admin-counts";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { SidebarNav } from "@/components/admin/sidebar";
import { PAGES, isPageSlug } from "@/lib/pages";

const labelMap: Record<string, string> = {
  admin: "Studio",
  orders: "Pesanan",
  products: "Produk",
  customers: "Pelanggan",
  newsletter: "Newsletter",
  discounts: "Diskon",
  sellers: "Mitra Seller",
  careers: "Karier",
  applications: "Lamaran",
  homepage: "Beranda",
  banners: "Banner",
  new: "Baru",
  pages: "Halaman",
  concerns: "Concerns",
  settings: "Pengaturan",
};

/** Breadcrumb label; a page slug under /admin/pages shows the page's own name. */
function labelFor(seg: string, prev?: string) {
  if (prev === "pages" && isPageSlug(seg)) return PAGES[seg].schema.name;
  if (prev === "careers" && seg !== "new" && seg !== "applications") return "Edit lowongan";
  return labelMap[seg] ?? capitalize(seg);
}

export function AdminTopbar({ counts, username }: { counts: NavCounts; username: string }) {
  const pathname = usePathname();
  const segments = pathname.split("/").filter(Boolean);
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 h-16 bg-paper/90 backdrop-blur supports-[backdrop-filter]:bg-paper/75 border-b border-line">
      <div className="h-full px-3 sm:px-6 lg:px-8 flex items-center gap-4">
        {/* Mobile: the same nav as the desktop rail, in a drawer */}
        <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
          <SheetTrigger asChild>
            <button
              type="button"
              aria-label="Buka menu"
              className="lg:hidden h-11 w-11 inline-flex items-center justify-center text-ink hover:bg-bone transition-colors"
            >
              <Menu className="h-5 w-5" />
            </button>
          </SheetTrigger>
          <SheetContent side="left" hideClose className="p-0 w-[288px] max-w-[85vw] bg-brand border-none">
            <SheetTitle className="sr-only">Menu Studio</SheetTitle>
            <SidebarNav counts={counts} username={username} onNavigate={() => setMenuOpen(false)} />
          </SheetContent>
        </Sheet>

        {/* Breadcrumb */}
        <span className="md:hidden font-medium text-ink truncate">
          {labelFor(segments[segments.length - 1] ?? "", segments[segments.length - 2])}
        </span>
        <nav aria-label="Breadcrumb" className="hidden md:flex items-center text-[13px] text-ink-soft min-w-0">
          {segments.map((seg, i) => {
            const path = "/" + segments.slice(0, i + 1).join("/");
            const isLast = i === segments.length - 1;
            return (
              <span key={path} className="inline-flex items-center min-w-0">
                {i > 0 && <span className="mx-2 text-ink-soft/50">/</span>}
                {isLast ? (
                  <span className="text-ink font-medium truncate">
                    {labelFor(seg, segments[i - 1])}
                  </span>
                ) : (
                  <Link
                    href={path}
                    className="tap hover:text-ink truncate transition-colors"
                  >
                    {labelFor(seg, segments[i - 1])}
                  </Link>
                )}
              </span>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          {/* Orders needing action: the dot only shows when there are some */}
          <Link
            href="/admin/orders"
            aria-label={counts.orders?.tone === "alert" ? counts.orders.title : "Pesanan"}
            title={counts.orders?.tone === "alert" ? counts.orders.title : "Pesanan"}
            className="relative h-10 w-10 inline-flex items-center justify-center text-ink hover:bg-bone transition-colors"
          >
            <Bell className="h-4 w-4" aria-hidden />
            {counts.orders?.tone === "alert" && (
              <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-brand ring-2 ring-paper" aria-hidden />
            )}
          </Link>

          {/* View site */}
          <Link
            href="/"
            className="hidden sm:inline-flex items-center gap-1.5 h-10 px-3 text-[13px] text-ink-muted hover:text-ink hover:bg-bone transition-colors border border-line"
          >
            Lihat situs
          </Link>

          <form action={logout}>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 h-10 px-3 text-[13px] text-ink-muted hover:text-ink hover:bg-bone transition-colors border border-line"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden />
              Keluar
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}

function capitalize(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
