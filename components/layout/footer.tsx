"use client";

import Link from "next/link";
import {
  Facebook,
  Instagram,
  Mail,
  MessageCircle,
  Music,
  Twitter,
} from "lucide-react";
import { useLocale } from "@/lib/locale-provider";

export function Footer() {
  const { t, locale } = useLocale();

  return (
    <footer className="bg-brand text-paper mt-16">
      <div className="container-bleed pt-12 lg:pt-14 pb-6">
        <div className="grid grid-cols-12 gap-x-6 gap-y-10">
          {/* Brand block */}
          <div className="col-span-12 lg:col-span-5">
            <Link
              href="/"
              className="inline-flex items-center transition-opacity hover:opacity-85"
              aria-label="Prettywell home"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/logo/pwlogo-white.png"
                alt="Prettywell"
                className="h-9 md:h-10 w-auto select-none"
                draggable={false}
              />
            </Link>
            <h2 className="mt-6 font-display tracking-tight text-3xl md:text-4xl leading-[1.05] max-w-sm">
              {locale === "id" ? "Halo dari" : "Hello from"}{" "}
              <span className="italic font-light">Kediri.</span>
            </h2>
            <p className="mt-4 text-paper/75 max-w-sm text-[14px] leading-relaxed">
              {locale === "id"
                ? "Formulasi, konsultasi kulit, atau ide kerja sama, kami balas paling lambat 1×24 jam."
                : "Formulation questions, skin consultations, or partnerships, we reply within 24 hours."}
            </p>

            <div className="mt-6 flex items-center gap-1 -ml-2">
              <SocialLink href="https://instagram.com/prettywell.co" label="Instagram">
                <Instagram className="h-4 w-4" />
              </SocialLink>
              <SocialLink href="https://www.tiktok.com/@prettywell.co" label="TikTok">
                <Music className="h-4 w-4" />
              </SocialLink>
              <SocialLink
                href="https://m.facebook.com/profile.php?id=100084748743858"
                label="Facebook"
              >
                <Facebook className="h-4 w-4" />
              </SocialLink>
              <SocialLink href="https://twitter.com/prettywell_co" label="Twitter">
                <Twitter className="h-4 w-4" />
              </SocialLink>
            </div>
          </div>

          {/* Nav columns */}
          <div className="col-span-12 lg:col-span-7">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-8">
              <FooterCol
                title={t.footer.explore}
                links={[
                  { label: t.nav.products, href: "/products" },
                  {
                    label: locale === "id" ? "Bundling" : "Bundles",
                    href: "/products?category=bundling",
                  },
                  { label: t.nav.stores, href: "/stores" },
                ]}
              />
              <FooterCol
                title={t.footer.help}
                links={[
                  { label: t.nav.tracking, href: "/account/orders" },
                  {
                    label: locale === "id" ? "Pengembalian" : "Returns",
                    href: "/contact",
                  },
                  { label: "FAQ", href: "/contact" },
                ]}
              />
              <FooterCol
                title={t.footer.brand}
                links={[
                  { label: t.nav.stories, href: "/about" },
                  { label: t.nav.mission, href: "/vision" },
                  { label: t.nav.membership, href: "/membership" },
                  { label: t.nav.distributor, href: "/distributor" },
                ]}
              />
              <div>
                <h4 className="font-sans text-eyebrow text-paper/55">
                  {locale === "id" ? "Kontak" : "Contact"}
                </h4>
                <ul className="mt-4 space-y-2.5 text-[14px]">
                  <li>
                    <a
                      href="https://wa.me/62811354488"
                      target="_blank"
                      rel="noreferrer noopener"
                      className="inline-flex items-center gap-2 text-paper/85 hover:text-paper link-underline"
                    >
                      <MessageCircle className="h-3.5 w-3.5 opacity-70" />
                      <span className="tabular-nums">+62 811 354 488</span>
                    </a>
                  </li>
                  <li>
                    <a
                      href="mailto:halo@prettywell.co"
                      className="inline-flex items-center gap-2 text-paper/85 hover:text-paper link-underline"
                    >
                      <Mail className="h-3.5 w-3.5 opacity-70" />
                      halo@prettywell.co
                    </a>
                  </li>
                  <li className="text-paper/65 leading-snug pt-1">
                    {locale === "id" ? "Senin–Sabtu" : "Mon–Sat"}
                    <span className="block text-paper/55 text-[13px] tabular-nums">
                      09.00 – 16.00 WIB
                    </span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Legal row */}
        <div className="mt-10 pt-5 border-t border-paper/15 flex flex-col md:flex-row md:items-center md:justify-between gap-3 text-xs text-paper/55">
          <span>{t.footer.copy}</span>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link href="/contact" className="hover:text-paper transition-colors">
              {locale === "id" ? "Privasi" : "Privacy"}
            </Link>
            <Link href="/contact" className="hover:text-paper transition-colors">
              {locale === "id" ? "Syarat" : "Terms"}
            </Link>
            <span className="tabular-nums text-paper/40">v 2.0 · Kediri, ID</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({
  title,
  links,
}: {
  title: string;
  links: { label: string; href: string }[];
}) {
  return (
    <div>
      <h4 className="font-sans text-eyebrow text-paper/55">{title}</h4>
      <ul className="mt-4 space-y-2.5 text-[14px]">
        {links.map((l) => (
          <li key={l.href + l.label}>
            <Link href={l.href} className="text-paper/85 hover:text-paper link-underline">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

function SocialLink({
  href,
  label,
  children,
}: {
  href: string;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer noopener"
      aria-label={label}
      className="inline-flex h-9 w-9 items-center justify-center text-paper/75 hover:text-paper hover:bg-paper/10 transition-colors"
    >
      {children}
    </a>
  );
}
