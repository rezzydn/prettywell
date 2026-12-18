"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, ChevronDown, Menu, ShoppingBag, User, type LucideIcon } from "lucide-react";
import { useLocale } from "@/lib/locale-provider";
import { useCart } from "@/lib/cart";
import { LocaleSwitcher } from "@/components/common/locale-switcher";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { CartDrawer } from "@/components/cart/cart-drawer";
import { MobileNav } from "@/components/layout/mobile-nav";
import type { Category, Concern } from "@/lib/data";
import { cn } from "@/lib/utils";
import { assetUrl } from "@/lib/assets";
import { concernIcon } from "@/lib/concern-icons";

/** `member` is the signed-in customer's first name, or null for guests. */
export function Header({ categories, concerns, member }: { categories: Category[]; concerns: Concern[]; member: string | null }) {
  const { t, locale } = useLocale();
  const setOpen = useCart((s) => s.setOpen);
  const [count, setCount] = useState(0);
  const [hydrated, setHydrated] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    setHydrated(true);
    const unsub = useCart.subscribe((s) => setCount(s.lines.reduce((n, l) => n + l.qty, 0)));
    setCount(useCart.getState().lines.reduce((n, l) => n + l.qty, 0));
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      unsub();
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-40 print:hidden transition-colors duration-500 ease-out-quart",
        scrolled ? "bg-paper/95 backdrop-blur supports-[backdrop-filter]:bg-paper/80 border-b border-line" : "bg-paper",
      )}
    >
      <div className="container-bleed">
        <div className="flex items-center h-16 md:h-20 gap-6">
          {/* Mobile: menu */}
          <Sheet>
            <SheetTrigger asChild>
              <button
                className="lg:hidden -ml-3 inline-flex h-11 w-11 items-center justify-center text-ink hover:text-brand transition-colors"
                aria-label={locale === "id" ? "Buka menu" : "Open menu"}
              >
                <Menu className="h-5 w-5" />
              </button>
            </SheetTrigger>
            <SheetContent side="left" className="px-0">
              <MobileNav categories={categories} concerns={concerns} member={member} />
            </SheetContent>
          </Sheet>

          {/* Logo (left) */}
          <Link
            href="/"
            className="inline-flex items-center transition-opacity hover:opacity-80"
            aria-label="Prettywell home"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={assetUrl("logo/pwlogo.png")}
              alt="Prettywell"
              className="h-8 md:h-10 w-auto select-none"
              draggable={false}
            />
          </Link>

          {/* Right: nav + utility cluster */}
          <div className="ml-auto flex items-center gap-6">
            <nav className="hidden lg:flex items-center gap-7 text-sm">
              <DesktopMenuItem label={t.nav.products} href="/products">
                <DropPanel
                  eyebrow={locale === "id" ? "Belanja per kategori" : "Shop by category"}
                  items={categories.map((c) => ({
                    label: c.name[locale],
                    href: `/products?category=${c.slug}`,
                    desc: c.tagline[locale],
                  }))}
                  footer={{
                    label: locale === "id" ? "Lihat semua produk" : "View all products",
                    href: "/products",
                  }}
                />
              </DesktopMenuItem>

              <DesktopMenuItem label={t.nav.concerns} href="/products">
                <DropPanel
                  eyebrow={locale === "id" ? "Kulit kamu lagi kenapa?" : "What is your skin doing?"}
                  items={concerns.map((c) => ({
                    label: c.name[locale],
                    href: `/products?concern=${c.slug}`,
                    desc: c.short[locale],
                    icon: concernIcon(c.icon),
                  }))}
                />
              </DesktopMenuItem>

              <DesktopMenuItem label={t.nav.about} href="/about">
                <DropPanel
                  eyebrow={locale === "id" ? "Tentang kami" : "About us"}
                  items={[
                    { label: t.nav.stories, href: "/about" },
                    { label: t.nav.mission, href: "/vision" },
                    { label: t.nav.careers, href: "/careers" },
                    { label: t.nav.contact, href: "/contact" },
                  ]}
                />
              </DesktopMenuItem>

              <Link href="/stores" className="link-underline text-ink hover:text-brand transition-colors py-3">
                {t.nav.stores}
              </Link>
              <Link href="/membership" className="link-underline text-ink hover:text-brand transition-colors py-3">
                {t.nav.membership}
              </Link>
            </nav>

            <div className="hidden lg:block h-5 w-px bg-line" aria-hidden />

            <div className="flex items-center gap-1 sm:gap-2">
              <div className="hidden md:block">
                <LocaleSwitcher subtle />
              </div>

              <Link
                href={member ? "/account" : "/account/login"}
                className="relative inline-flex items-center justify-center h-11 w-11 text-ink hover:text-brand transition-colors"
                aria-label={member ? `${t.nav.account}: ${member}` : t.nav.login}
                title={member ? `${t.nav.account}: ${member}` : t.nav.login}
              >
                <User className="h-4 w-4" />
                {member && <span aria-hidden className="absolute bottom-2 right-2 h-1.5 w-1.5 rounded-full bg-brand" />}
              </Link>

              <button
                onClick={() => setOpen(true)}
                className="relative -mr-3 inline-flex items-center justify-center h-11 w-11 text-ink hover:text-brand transition-colors"
                aria-label={hydrated && count > 0 ? `${t.nav.cart} (${count})` : t.nav.cart}
              >
                <ShoppingBag className="h-4 w-4" />
                {hydrated && count > 0 && (
                  <span aria-hidden className="absolute top-0.5 right-0.5 inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-brand text-paper text-[10px] font-semibold tabular-nums">
                    {count}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      <CartDrawer />
    </header>
  );
}

function DesktopMenuItem({
  label,
  href,
  children,
}: {
  label: string;
  href: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="group relative">
      <Link
        href={href}
        aria-haspopup={children ? "true" : undefined}
        className="inline-flex items-center gap-1 text-ink hover:text-brand group-focus-within:text-brand transition-colors py-3"
      >
        {label}
        {children && (
          <ChevronDown
            aria-hidden
            className="h-3.5 w-3.5 opacity-60 transition-transform duration-300 ease-out-quart group-hover:rotate-180 group-focus-within:rotate-180"
          />
        )}
      </Link>
      {children && (
        // pt-2 bridges the gap so the panel doesn't close on the way down.
        <div className="invisible opacity-0 translate-y-1 group-hover:visible group-hover:opacity-100 group-hover:translate-y-0 group-focus-within:visible group-focus-within:opacity-100 group-focus-within:translate-y-0 absolute top-full left-1/2 -translate-x-1/2 pt-2 transition-[opacity,transform,visibility] duration-300 ease-out-quart">
          {children}
        </div>
      )}
    </div>
  );
}

function DropPanel({
  eyebrow,
  items,
  footer,
}: {
  eyebrow: string;
  items: { label: string; href: string; desc?: string; icon?: LucideIcon }[];
  footer?: { label: string; href: string };
}) {
  return (
    <div className="bg-paper border border-line shadow-soft min-w-[440px] p-2">
      <div className="px-4 pt-3 pb-2 eyebrow text-ink-soft">{eyebrow}</div>
      <ul className="grid grid-cols-2 gap-x-2">
        {items.map((it) => {
          const Icon = it.icon;
          return (
            <li key={it.href}>
              <Link
                href={it.href}
                className="flex gap-3 px-4 py-3 hover:bg-bone focus-visible:bg-bone transition-colors group/item"
              >
                {Icon && <Icon aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-brand" />}
                <span className="min-w-0">
                  <span className="block text-sm text-ink group-hover/item:text-brand transition-colors">
                    {it.label}
                  </span>
                  {it.desc && (
                    <span className="block text-xs text-ink-soft mt-0.5 line-clamp-1">{it.desc}</span>
                  )}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
      {footer && (
        <Link
          href={footer.href}
          className="group/all mt-2 flex items-center justify-between border-t border-line px-4 pb-2 pt-4 text-sm font-medium text-ink hover:text-brand focus-visible:text-brand transition-colors"
        >
          {footer.label}
          <ArrowRight
            aria-hidden
            className="h-4 w-4 transition-transform duration-300 ease-out-quart group-hover/all:translate-x-1"
          />
        </Link>
      )}
    </div>
  );
}
