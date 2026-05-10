"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  Users,
  Tag,
  Image as ImageIcon,
  Store,
  Settings,
  LifeBuoy,
  LogOut,
  Sparkles,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { adminUser } from "@/lib/admin-data";
import { cn } from "@/lib/utils";

type NavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  badge?: string;
};

type NavGroup = {
  title: string;
  items: NavItem[];
};

const groups: NavGroup[] = [
  {
    title: "Overview",
    items: [{ label: "Dashboard", href: "/admin", icon: LayoutDashboard }],
  },
  {
    title: "Commerce",
    items: [
      { label: "Pesanan", href: "/admin/orders", icon: ShoppingBag, badge: "12" },
      { label: "Produk", href: "/admin/products", icon: Package },
      { label: "Diskon", href: "/admin/discounts", icon: Tag },
    ],
  },
  {
    title: "Audience",
    items: [
      { label: "Pelanggan", href: "/admin/customers", icon: Users },
      { label: "Concerns", href: "/admin/concerns", icon: Sparkles },
    ],
  },
  {
    title: "Content",
    items: [
      { label: "Banner", href: "/admin/banners", icon: ImageIcon },
      { label: "Toko Offline", href: "/admin/stores", icon: Store },
    ],
  },
];

export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden lg:flex flex-col w-[260px] shrink-0 bg-brand text-paper sticky top-0 h-dvh self-start z-40">
      {/* Brand mark */}
      <div className="h-16 px-6 flex items-center border-b border-paper/10">
        <Link href="/admin" className="inline-flex items-center transition-opacity hover:opacity-85">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/logo/pwlogo-white.png"
            alt="Prettywell"
            className="h-7 w-auto select-none"
            draggable={false}
          />
          <span className="ml-3 text-[11px] uppercase tracking-[0.2em] text-paper/55 font-medium">
            Studio
          </span>
        </Link>
      </div>

      {/* Nav scroll area */}
      <nav className="flex-1 overflow-y-auto px-3 py-5 scrollbar-hide">
        {groups.map((g) => (
          <div key={g.title} className="mb-6 last:mb-2">
            <div className="px-3 mb-2 text-[10px] uppercase tracking-[0.22em] text-paper/45 font-medium">
              {g.title}
            </div>
            <ul className="space-y-0.5">
              {g.items.map((it) => {
                const active = isActive(pathname, it.href);
                const Icon = it.icon;
                return (
                  <li key={it.href}>
                    <Link
                      href={it.href}
                      className={cn(
                        "group relative flex items-center gap-3 px-3 h-9 text-[13px] transition-colors",
                        active
                          ? "bg-paper/10 text-paper"
                          : "text-paper/70 hover:text-paper hover:bg-paper/5",
                      )}
                    >
                      {active && (
                        <span className="absolute left-0 top-1.5 bottom-1.5 w-[3px] bg-peach" />
                      )}
                      <Icon className="h-4 w-4 shrink-0 opacity-90" strokeWidth={1.6} />
                      <span className="flex-1 truncate">{it.label}</span>
                      {it.badge && (
                        <span className="text-[10px] px-1.5 py-0.5 bg-peach/90 text-ink font-semibold tabular-nums">
                          {it.badge}
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Bottom: helper + user */}
      <div className="border-t border-paper/10 p-3 space-y-1">
        <Link
          href="/admin/settings"
          className={cn(
            "flex items-center gap-3 px-3 h-9 text-[13px] transition-colors",
            pathname.startsWith("/admin/settings")
              ? "bg-paper/10 text-paper"
              : "text-paper/70 hover:text-paper hover:bg-paper/5",
          )}
        >
          <Settings className="h-4 w-4" strokeWidth={1.6} />
          <span>Pengaturan</span>
        </Link>
        <a
          href="https://wa.me/62811354488"
          target="_blank"
          rel="noreferrer noopener"
          className="flex items-center gap-3 px-3 h-9 text-[13px] text-paper/70 hover:text-paper hover:bg-paper/5 transition-colors"
        >
          <LifeBuoy className="h-4 w-4" strokeWidth={1.6} />
          <span>Bantuan</span>
        </a>
      </div>

      <div className="border-t border-paper/10 p-3">
        <div className="flex items-center gap-3 px-2 py-2">
          <div className="h-9 w-9 shrink-0 inline-flex items-center justify-center bg-paper/15 text-paper text-xs font-semibold tracking-wide">
            {adminUser.initials}
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[13px] font-medium truncate">{adminUser.name}</div>
            <div className="text-[11px] text-paper/55 truncate">
              {adminUser.role} · {adminUser.email}
            </div>
          </div>
          <button
            aria-label="Sign out"
            className="h-8 w-8 inline-flex items-center justify-center text-paper/55 hover:text-paper hover:bg-paper/5 transition-colors"
          >
            <LogOut className="h-3.5 w-3.5" strokeWidth={1.6} />
          </button>
        </div>
      </div>
    </aside>
  );
}

function isActive(pathname: string, href: string) {
  if (href === "/admin") return pathname === "/admin";
  return pathname === href || pathname.startsWith(href + "/");
}
