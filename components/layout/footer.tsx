"use client";

import Link from "next/link";
import { ArrowUpRight, Mail } from "lucide-react";
import { FacebookIcon, InstagramIcon, TikTokIcon, WhatsAppIcon, XIcon, YouTubeIcon } from "@/components/common/social-icons";
import { SOCIALS, displayWhatsApp, waLink, type SocialKey, type SocialLinks } from "@/lib/site-chrome";
import type { Concern } from "@/lib/data";
import { useLocale } from "@/lib/locale-provider";
import { useSiteContact } from "@/components/common/site-contact";
import { assetUrl } from "@/lib/assets";


const SOCIAL_ICONS: Record<SocialKey, React.ReactNode> = {
  instagram: <InstagramIcon className="h-[18px] w-[18px]" />,
  tiktok: <TikTokIcon className="h-[18px] w-[18px]" />,
  facebook: <FacebookIcon className="h-[18px] w-[18px]" />,
  x: <XIcon className="h-4 w-4" />,
  youtube: <YouTubeIcon className="h-[18px] w-[18px]" />,
};

export function Footer({ concerns, socials }: { concerns: Concern[]; socials: SocialLinks }) {
  const socialLinks = SOCIALS.filter((s) => socials[s.key]);
  const { t, locale } = useLocale();
  const contact = useSiteContact();
  const WHATSAPP = waLink(contact.whatsapp);
  const id = locale === "id";

  return (
    <footer className="bg-brand text-paper mt-16 print:hidden">
      <div className="container-bleed pt-14 lg:pt-20 pb-8">
        <div className="grid grid-cols-12 gap-x-6 gap-y-12">
          {/* Brand block */}
          <div className="col-span-12 lg:col-span-5">
            <Link
              href="/"
              className="inline-flex items-center transition-opacity hover:opacity-85"
              aria-label="Prettywell home"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={assetUrl("logo/pwlogo-white.png")}
                alt="Prettywell"
                className="h-9 md:h-10 w-auto select-none"
                draggable={false}
              />
            </Link>
            <h2 className="mt-8 font-display tracking-tight text-4xl md:text-5xl leading-[1.02] max-w-sm text-paper balance">
              {id ? "Bingung pilih yang mana?" : "Not sure which one?"}{" "}
              <span className="italic font-light">{id ? "Tanya kami." : "Ask us."}</span>
            </h2>
            <p className="mt-4 text-paper/80 max-w-sm text-[15px] leading-relaxed pretty">
              {id
                ? "Ceritakan kondisi kulitmu di WhatsApp. Yang balas tim kami sendiri, bukan bot, Senin–Sabtu 09.00–16.00 WIB."
                : "Tell us about your skin on WhatsApp. Our own team replies, not a bot, Mon–Sat 9am–4pm WIB."}
            </p>
            <a
              href={WHATSAPP}
              target="_blank"
              rel="noreferrer noopener"
              className="mt-6 inline-flex h-12 items-center gap-2 rounded-full bg-paper px-6 text-sm font-medium text-brand transition-colors hover:bg-brand-tint"
            >
              <WhatsAppIcon className="h-4 w-4" />
              {id ? "Chat di WhatsApp" : "Chat on WhatsApp"}
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
            </a>
          </div>

          {/* Nav columns */}
          <nav
            aria-label={id ? "Tautan footer" : "Footer links"}
            className="col-span-12 lg:col-span-7 grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-10"
          >
            <FooterCol
              title={id ? "Per concern" : "By concern"}
              links={concerns.map((c) => ({
                label: c.name[locale],
                href: `/products?concern=${c.slug}`,
              }))}
            />
            <FooterCol
              title={id ? "Belanja" : "Shop"}
              links={[
                { label: id ? "Semua produk" : "All products", href: "/products" },
                { label: id ? "Paket hemat" : "Bundles", href: "/products?category=bundling" },
                { label: t.nav.stores, href: "/stores" },
                { label: t.nav.membership, href: "/membership" },
                { label: id ? "Lacak pesanan" : "Track order", href: "/track" },
              ]}
            />
            <FooterCol
              title={t.footer.brand}
              links={[
                { label: t.nav.stories, href: "/about" },
                { label: t.nav.mission, href: "/vision" },
                { label: t.nav.careers, href: "/careers" },
                { label: t.nav.distributor, href: "/distributor" },
                { label: t.nav.contact, href: "/contact" },
              ]}
            />
            <div>
              <h3 className="eyebrow font-sans text-paper/75">{id ? "Kontak" : "Contact"}</h3>
              <ul className="mt-4 space-y-1 text-[15px]">
                <li>
                  <a
                    href={WHATSAPP}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="inline-flex min-h-10 items-center gap-2 text-paper/90 hover:text-paper"
                  >
                    <WhatsAppIcon className="h-3.5 w-3.5 opacity-75" />
                    <span className="tabular-nums">{displayWhatsApp(contact.whatsapp)}</span>
                  </a>
                </li>
                <li>
                  <a
                    href={`mailto:${contact.email}`}
                    className="inline-flex min-h-10 items-center gap-2 text-paper/90 hover:text-paper"
                  >
                    <Mail className="h-3.5 w-3.5 opacity-75" aria-hidden />
                    {contact.email}
                  </a>
                </li>
                <li>
                  <Link href="/contact" className="inline-flex min-h-10 items-center text-paper/90 hover:text-paper">
                    {id ? "Retur & pengembalian" : "Returns"}
                  </Link>
                </li>
              </ul>
            </div>
          </nav>
        </div>

        {/* Bottom row */}
        <div className="mt-14 pt-6 border-t border-paper/20 flex flex-col-reverse md:flex-row md:items-center md:justify-between gap-4">
          <p className="text-[13px] text-paper/75">{t.footer.copy}</p>
          {socialLinks.length > 0 && (
            <div className="flex items-center -ml-3 md:ml-0 md:-mr-3">
              {socialLinks.map((s) => (
                <SocialLink key={s.key} href={socials[s.key]} label={s.label}>
                  {SOCIAL_ICONS[s.key]}
                </SocialLink>
              ))}
            </div>
          )}
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, links }: { title: string; links: { label: string; href: string }[] }) {
  return (
    <div>
      <h3 className="eyebrow font-sans text-paper/75">{title}</h3>
      <ul className="mt-4 space-y-1 text-[15px]">
        {links.map((l) => (
          <li key={l.href + l.label}>
            <Link href={l.href} className="inline-flex min-h-10 items-center text-paper/90 hover:text-paper link-underline">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

function SocialLink({ href, label, children }: { href: string; label: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer noopener"
      aria-label={label}
      className="inline-flex h-11 w-11 items-center justify-center text-paper/85 hover:text-paper hover:bg-paper/10 transition-colors"
    >
      {children}
    </a>
  );
}
