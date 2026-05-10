"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Menu, Search, ShoppingBag, User } from "lucide-react";
import { useLocale } from "@/lib/locale-provider";
import { useCart } from "@/lib/cart";
import { LocaleSwitcher } from "@/components/common/locale-switcher";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { CartDrawer } from "@/components/cart/cart-drawer";
import { MobileNav } from "@/components/layout/mobile-nav";
import { categories, concerns } from "@/lib/data";
import { cn } from "@/lib/utils";

export function Header() {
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
        "sticky top-0 z-40 transition-colors duration-500 ease-out-quart",
        scrolled ? "bg-paper/95 backdrop-blur supports-[backdrop-filter]:bg-paper/80 border-b border-line" : "bg-paper",
      )}
    >
      <div className="container-bleed">
        <div className="flex items-center h-16 md:h-20 gap-6">
          {/* Mobile: menu */}
          <Sheet>
            <SheetTrigger asChild>
              <button
                className="lg:hidden -ml-1 p-1 text-ink hover:text-brand transition-colors"
                aria-label="Open menu"
              >
                <Menu className="h-5 w-5" />
              </button>
            </SheetTrigger>
            <SheetContent side="left" className="px-0">
              <MobileNav />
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
              src="/images/logo/pwlogo.png"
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
                />
              </DesktopMenuItem>

              <DesktopMenuItem label={t.nav.concerns} href="/products">
                <DropPanel
                  eyebrow={locale === "id" ? "Belanja per concern" : "Shop by concern"}
                  items={concerns.map((c) => ({
                    label: c.name[locale],
                    href: `/products?concern=${c.slug}`,
                    desc: c.short[locale],
                  }))}
                />
              </DesktopMenuItem>

              <DesktopMenuItem label={t.nav.about} href="/about">
                <DropPanel
                  eyebrow={locale === "id" ? "Tentang kami" : "About us"}
                  items={[
                    { label: t.nav.stories, href: "/about" },
                    { label: t.nav.mission, href: "/vision" },
                    { label: t.nav.contact, href: "/contact" },
                  ]}
                />
              </DesktopMenuItem>

              <Link href="/stores" className="link-underline text-ink hover:text-brand transition-colors">
                {t.nav.stores}
              </Link>
              <Link href="/membership" className="link-underline text-ink hover:text-brand transition-colors">
                {t.nav.membership}
              </Link>
            </nav>

            <div className="hidden lg:block h-5 w-px bg-line" aria-hidden />

            <div className="flex items-center gap-1 sm:gap-2">
              <button
                className="hidden md:inline-flex items-center justify-center h-10 w-10 text-ink hover:text-brand transition-colors"
                aria-label="Search"
              >
                <Search className="h-4 w-4" />
              </button>

              <div className="hidden md:block">
                <LocaleSwitcher subtle />
              </div>

              <Link
                href="/account/login"
                className="inline-flex items-center justify-center h-10 w-10 text-ink hover:text-brand transition-colors"
                aria-label={t.nav.login}
              >
                <User className="h-4 w-4" />
              </Link>

              <button
                onClick={() => setOpen(true)}
                className="relative inline-flex items-center justify-center h-10 w-10 text-ink hover:text-brand transition-colors"
                aria-label={t.nav.cart}
              >
                <ShoppingBag className="h-4 w-4" />
                {hydrated && count > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-brand text-paper text-[10px] font-semibold tabular-nums">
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
        className="link-underline text-ink hover:text-brand transition-colors py-2"
      >
        {label}
      </Link>
      {children && (
        <div className="invisible opacity-0 translate-y-1 group-hover:visible group-hover:opacity-100 group-hover:translate-y-0 absolute top-full left-1/2 -translate-x-1/2 mt-2 transition-all duration-300 ease-out-quart">
          {children}
        </div>
      )}
    </div>
  );
}

function DropPanel({
  eyebrow,
  items,
}: {
  eyebrow: string;
  items: { label: string; href: string; desc?: string }[];
}) {
  return (
    <div className="bg-paper border border-line shadow-soft min-w-[420px] p-2">
      <div className="px-4 pt-3 pb-2 eyebrow">{eyebrow}</div>
      <ul className="grid grid-cols-2 gap-x-2">
        {items.map((it) => (
          <li key={it.href}>
            <Link
              href={it.href}
              className="block px-4 py-3 hover:bg-bone transition-colors group/item"
            >
              <div className="text-sm text-ink group-hover/item:text-brand transition-colors">
                {it.label}
              </div>
              {it.desc && (
                <div className="text-xs text-ink-soft mt-0.5 line-clamp-1">{it.desc}</div>
              )}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
