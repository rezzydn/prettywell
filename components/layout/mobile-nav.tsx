"use client";

import Link from "next/link";
import { useLocale } from "@/lib/locale-provider";
import type { Category, Concern } from "@/lib/data";
import { LocaleSwitcher } from "@/components/common/locale-switcher";
import { SheetClose } from "@/components/ui/sheet";
import { assetUrl } from "@/lib/assets";
import { concernIcon } from "@/lib/concern-icons";
import type { LucideIcon } from "lucide-react";

export function MobileNav({ categories, concerns, member }: { categories: Category[]; concerns: Concern[]; member: string | null }) {
  const { t, locale } = useLocale();

  return (
    <div className="h-full flex flex-col">
      <div className="px-6 py-5 border-b border-line">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={assetUrl("logo/pwlogo.png")}
          alt="Prettywell"
          className="h-8 w-auto select-none"
          draggable={false}
        />
      </div>

      <nav className="flex-1 overflow-y-auto py-4">
        <Section title={locale === "id" ? "Kulit kamu lagi kenapa?" : "What is your skin doing?"}>
          {concerns.map((c) => (
            <Item
              key={c.slug}
              href={`/products?concern=${c.slug}`}
              label={c.name[locale]}
              icon={concernIcon(c.icon)}
            />
          ))}
        </Section>

        <Section title={locale === "id" ? "Belanja" : "Shop"}>
          <Item href="/products" label={locale === "id" ? "Semua produk" : "All products"} />
          {categories.map((c) => (
            <Item
              key={c.slug}
              href={`/products?category=${c.slug}`}
              label={c.name[locale]}
              indent
            />
          ))}
        </Section>

        <Section title={t.nav.about}>
          <Item href="/about" label={t.nav.stories} />
          <Item href="/vision" label={t.nav.mission} />
          <Item href="/careers" label={t.nav.careers} />
          <Item href="/contact" label={t.nav.contact} />
          <Item href="/stores" label={t.nav.stores} />
        </Section>

        <Section title={locale === "id" ? "Lainnya" : "More"}>
          <Item href="/membership" label={t.nav.membership} />
          <Item href="/distributor" label={t.nav.distributor} />
          {member ? (
            <>
              <Item href="/account" label={t.nav.account} />
              <Item href="/account/orders" label={t.nav.orders} />
            </>
          ) : (
            <>
              <Item href="/account/login" label={t.nav.login} />
              <Item href="/account/register" label={t.nav.register} />
            </>
          )}
        </Section>
      </nav>

      <div className="px-6 py-4 border-t border-line flex items-center justify-between">
        <LocaleSwitcher subtle />
        <span className="text-eyebrow text-ink-soft">prettywell.shop</span>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="px-2 mb-4">
      <div className="px-4 pt-3 pb-2 eyebrow">{title}</div>
      <ul>{children}</ul>
    </div>
  );
}

function Item({
  href,
  label,
  indent,
  icon: Icon,
}: {
  href: string;
  label: string;
  indent?: boolean;
  icon?: LucideIcon;
}) {
  return (
    <li>
      <SheetClose asChild>
        <Link
          href={href}
          className={
            "flex min-h-11 items-center gap-3 text-ink hover:text-brand transition-colors " +
            (indent ? "pl-8 pr-4 text-sm text-ink-muted" : "px-4 text-base")
          }
        >
          {Icon && <Icon aria-hidden className="h-4 w-4 shrink-0 text-brand" />}
          {label}
        </Link>
      </SheetClose>
    </li>
  );
}
