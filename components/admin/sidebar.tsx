"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  Image as ImageIcon,
  LayoutDashboard,
  LifeBuoy,
  LogOut,
  Package,
  Settings,
  ShoppingBag,
  Briefcase,
  FileText,
  Handshake,
  Mail,
  Tag,
  Users,
  type LucideIcon,
} from "lucide-react";
import type { NavBadge, NavCounts } from "@/lib/admin-counts";
import { logout } from "@/app/(admin-auth)/admin/login/actions";
import { cn } from "@/lib/utils";
import { assetUrl } from "@/lib/assets";
import { profileInitials } from "@/lib/admin-profile";

type NavItem = { label: string; href: string; icon: LucideIcon; countKey?: keyof NavCounts };

const groups: { title: string; items: NavItem[] }[] = [
  { title: "Ringkasan", items: [{ label: "Dashboard", href: "/admin", icon: LayoutDashboard }] },
  {
    title: "Penjualan",
    items: [
      { label: "Pesanan", href: "/admin/orders", icon: ShoppingBag, countKey: "orders" },
      { label: "Produk", href: "/admin/products", icon: Package, countKey: "products" },
      { label: "Diskon", href: "/admin/discounts", icon: Tag, countKey: "discounts" },
      { label: "Pelanggan", href: "/admin/customers", icon: Users },
      { label: "Newsletter", href: "/admin/newsletter", icon: Mail },
    ],
  },
  {
    title: "Tim & mitra",
    items: [
      { label: "Mitra Seller", href: "/admin/sellers", icon: Handshake, countKey: "sellers" },
      { label: "Karier", href: "/admin/careers", icon: Briefcase, countKey: "careers" },
    ],
  },
  {
    title: "Konten",
    items: [
      { label: "Beranda", href: "/admin/homepage", icon: Home },
      { label: "Banner", href: "/admin/banners", icon: ImageIcon, countKey: "banners" },
      { label: "Halaman", href: "/admin/pages", icon: FileText },
    ],
  },
];

/** Desktop rail. The same nav renders in the mobile drawer (AdminMobileNav). */
export function AdminSidebar({ counts, username }: { counts: NavCounts; username: string }) {
  return (
    <aside className="hidden lg:flex flex-col w-[264px] shrink-0 bg-brand text-paper sticky top-0 h-dvh self-start z-40">
      <SidebarNav counts={counts} username={username} />
    </aside>
  );
}

export function SidebarNav({
  counts,
  username,
  onNavigate,
}: {
  counts: NavCounts;
  username: string;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();

  return (
    <div className="flex h-full flex-col bg-brand text-paper">
      <div className="h-16 px-6 flex items-center border-b border-paper/15">
        <Link href="/admin" onClick={onNavigate} className="inline-flex items-center gap-3 transition-opacity hover:opacity-85">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={assetUrl("logo/pwlogo-white.png")} alt="Prettywell" className="h-7 w-auto select-none" draggable={false} />
          <span className="rounded-full border border-paper/30 px-2 py-0.5 text-[10px] uppercase tracking-[0.18em] text-paper/85 font-medium">
            Studio
          </span>
        </Link>
      </div>

      <nav aria-label="Studio" className="flex-1 overflow-y-auto px-3 py-5 scrollbar-hide">
        {groups.map((g) => (
          <div key={g.title} className="mb-6 last:mb-2">
            <div className="px-3 mb-2 text-[11px] uppercase tracking-[0.18em] text-paper/70 font-medium">{g.title}</div>
            <ul className="space-y-1">
              {g.items.map((it) => {
                const active = isActive(pathname, it.href);
                const badge = it.countKey ? counts[it.countKey] : undefined;
                const Icon = it.icon;
                return (
                  <li key={it.href}>
                    <Link
                      href={it.href}
                      onClick={onNavigate}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "flex items-center gap-3 rounded-md px-3 h-10 text-[13.5px] transition-colors",
                        active ? "bg-paper text-brand font-medium" : "text-paper/85 hover:text-paper hover:bg-paper/10",
                      )}
                    >
                      <Icon className="h-4 w-4 shrink-0" strokeWidth={active ? 2 : 1.7} aria-hidden />
                      <span className="flex-1 truncate">{it.label}</span>
                      {badge && <CountPill badge={badge} onActive={active} />}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="border-t border-paper/15 p-3 space-y-1">
        <Link
          href="/admin/settings"
          onClick={onNavigate}
          aria-current={pathname.startsWith("/admin/settings") ? "page" : undefined}
          className={cn(
            "flex items-center gap-3 rounded-md px-3 h-10 text-[13.5px] transition-colors",
            pathname.startsWith("/admin/settings")
              ? "bg-paper text-brand font-medium"
              : "text-paper/85 hover:text-paper hover:bg-paper/10",
          )}
        >
          <Settings className="h-4 w-4" strokeWidth={1.7} aria-hidden />
          Pengaturan
        </Link>
        <a
          href="https://wa.me/62811354488"
          target="_blank"
          rel="noreferrer noopener"
          className="flex items-center gap-3 rounded-md px-3 h-10 text-[13.5px] text-paper/85 hover:text-paper hover:bg-paper/10 transition-colors"
        >
          <LifeBuoy className="h-4 w-4" strokeWidth={1.7} aria-hidden />
          Bantuan
        </a>
      </div>

      <div className="border-t border-paper/15 p-3">
        <div className="flex items-center gap-3 px-2 py-1.5">
          <div className="h-9 w-9 shrink-0 rounded-full inline-flex items-center justify-center bg-peach text-brand-ink text-xs font-semibold uppercase">
            {profileInitials(username)}
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[13px] font-medium truncate">{username}</div>
            <div className="text-[11px] text-paper/70 truncate">Tim Prettywell</div>
          </div>
          <form action={logout}>
            <button
              type="submit"
              aria-label="Keluar"
              title="Keluar"
              className="h-10 w-10 rounded-md inline-flex items-center justify-center text-paper/80 hover:text-paper hover:bg-paper/10 transition-colors"
            >
              <LogOut className="h-4 w-4" strokeWidth={1.7} aria-hidden />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

/**
 * Count with its meaning ("3 diproses", "1 aktif"). Peach = needs attention; a soft
 * translucent pill = plain inventory count. Inverts on the active (paper) row.
 */
function CountPill({ badge, onActive }: { badge: NavBadge; onActive: boolean }) {
  const alert = badge.tone === "alert";
  return (
    <span
      title={badge.title}
      className={cn(
        "inline-flex h-6 min-w-6 justify-center items-center gap-1 rounded-full px-2.5 text-[11px] font-medium tabular-nums whitespace-nowrap",
        alert
          ? "bg-peach text-brand-ink"
          : onActive
            ? "bg-brand-tint text-brand ring-1 ring-inset ring-brand/25"
            : "bg-paper/20 text-paper ring-1 ring-inset ring-paper/30",
      )}
    >
      {alert && <span className="h-1.5 w-1.5 rounded-full bg-brand-ink" aria-hidden />}
      <span className="font-semibold">{badge.count}</span>
      {badge.label && <span className={cn(alert ? "text-brand-ink/80" : onActive ? "text-brand/80" : "text-paper/80")}>{badge.label}</span>}
      <span className="sr-only">, {badge.title}</span>
    </span>
  );
}

function isActive(pathname: string, href: string) {
  if (href === "/admin") return pathname === "/admin";
  return pathname === href || pathname.startsWith(href + "/");
}
