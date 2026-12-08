"use client";

import { useState } from "react";
import { ArrowUpRight, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { useLocale } from "@/lib/locale-provider";
import { PageHeader } from "@/components/products/page-header";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/common/scroll-reveal";
import { marketplaces } from "@/lib/data";

const MAP_SRC =
  "https://maps.google.com/maps?q=Prettywell+Glow+Ahead+Kediri+Jawa+Timur&t=&z=13&ie=UTF8&iwloc=&output=embed";

export function ContactView() {
  const { locale } = useLocale();
  const [done, setDone] = useState(false);

  const t = {
    id: {
      headerEyebrow: "Temukan Kami",
      headerTitle: ["Mampir ke studio,", "atau sapa kami", "online."],
      headerSubtitle:
        "Studio kami ada di Kediri, Jawa Timur. Kalau lebih dekat lewat layar, kami juga ada di marketplace dan WhatsApp setiap hari kerja.",
      locationEyebrow: "Lokasi Kami",
      locationName: "Prettywell Glow Ahead",
      locationBody:
        "Studio dan workshop formulasi kami di Kediri, Jawa Timur. Untuk konsultasi langsung dengan tim formulasi, mohon buat janji temu dulu lewat WhatsApp.",
      locationAddress: "Kediri, Jawa Timur 64129, Indonesia",
      directionsLabel: "Buka di Google Maps",
      ecomEyebrow: "Ecommerce Kami",
      ecomTitle: "Belanja lebih dekat, lewat marketplace favoritmu.",
      ecomBody:
        "Akun resmi Prettywell tersedia di marketplace berikut. Pilih satu yang paling kamu nyaman, semuanya kami pantau langsung.",
      contactEyebrow: "Detail Kontak",
      contactTitle: "Halo, kami balas semuanya.",
      contactBody:
        "Tim kami online Senin sampai Sabtu, 09.00 sampai 16.00 WIB. Di luar jam itu, balasan paling lambat 1x24 jam.",
      whatsapp: "WhatsApp",
      whatsappBody: "Konsultasi kulit, pesanan, kerja sama",
      phone: "Telepon",
      email: "Email",
      studio: "Studio",
      formEyebrow: "Atau kirim pesan",
      formTitle: "Form lebih nyaman?",
      formBody:
        "Tinggalkan pesan kalau topiknya panjang atau perlu lampiran nanti. Kami balas via email yang kamu isi.",
      name: "Nama",
      topic: "Topik",
      topicPlaceholder: "Konsultasi, pengembalian, kerja sama...",
      message: "Pesan",
      send: "Kirim pesan",
      thanks: "Terima kasih.",
      thanksBody: "Pesanmu sudah masuk. Kami balas dalam 1x24 jam.",
    },
    en: {
      headerEyebrow: "Find Us",
      headerTitle: ["Drop by the studio,", "or say hi", "online."],
      headerSubtitle:
        "Our studio is in Kediri, East Java. If a screen is closer, we are on every major marketplace and on WhatsApp every workday.",
      locationEyebrow: "Our Location",
      locationName: "Prettywell Glow Ahead",
      locationBody:
        "Our studio and formulation workshop in Kediri, East Java. For a direct consultation with the formulation team, please book ahead on WhatsApp.",
      locationAddress: "Kediri, East Java 64129, Indonesia",
      directionsLabel: "Open in Google Maps",
      ecomEyebrow: "Our Marketplaces",
      ecomTitle: "Shop closer, on your favorite marketplace.",
      ecomBody:
        "Prettywell official accounts on the marketplaces below. Pick whichever you are most comfortable with, we watch them all directly.",
      contactEyebrow: "Contact Details",
      contactTitle: "Hi, we read everything.",
      contactBody:
        "Our team is online Monday to Saturday, 9am to 4pm Jakarta time. Outside that, we reply within 24 hours.",
      whatsapp: "WhatsApp",
      whatsappBody: "Skin consultation, orders, partnerships",
      phone: "Phone",
      email: "Email",
      studio: "Studio",
      formEyebrow: "Or send a message",
      formTitle: "Prefer a form?",
      formBody:
        "Leave a note if your topic is long or you might need to attach files later. We will reply by email.",
      name: "Name",
      topic: "Topic",
      topicPlaceholder: "Consultation, return, partnership...",
      message: "Message",
      send: "Send message",
      thanks: "Thank you.",
      thanksBody: "Your message is in. We will reply within 24 hours.",
    },
  }[locale];

  return (
    <>
      <PageHeader
        eyebrow={t.headerEyebrow}
        title={t.headerTitle}
        subtitle={t.headerSubtitle}
      />

      {/* Location + map */}
      <section className="container-bleed pt-12 lg:pt-16 pb-10 lg:pb-16">
        <div className="grid grid-cols-12 gap-x-6 gap-y-8 mb-8 lg:mb-10">
          <Reveal className="col-span-12 md:col-span-5">
            <div className="eyebrow text-brand mb-3">{t.locationEyebrow}</div>
            <h2 className="font-display text-3xl md:text-4xl lg:text-5xl tracking-tight balance">
              {t.locationName}
            </h2>
          </Reveal>
          <Reveal className="col-span-12 md:col-span-6 md:col-start-7" delay={0.05}>
            <p className="text-ink-muted leading-relaxed pretty max-w-prose">
              {t.locationBody}
            </p>
            <div className="mt-5 flex items-start gap-3 text-sm">
              <MapPin className="h-4 w-4 text-brand mt-0.5 shrink-0" />
              <span className="text-ink leading-relaxed">{t.locationAddress}</span>
            </div>
            <a
              href="https://maps.google.com/?q=Prettywell+Glow+Ahead+Kediri"
              target="_blank"
              rel="noreferrer noopener"
              className="mt-5 inline-flex items-center gap-1.5 text-sm text-ink hover:text-brand link-underline tap transition-colors"
            >
              {t.directionsLabel}
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </Reveal>
        </div>

        <Reveal delay={0.1}>
          <div className="relative aspect-[16/10] sm:aspect-[16/9] lg:aspect-[21/9] bg-bone overflow-hidden border border-line">
            <iframe
              src={MAP_SRC}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="absolute inset-0 w-full h-full"
              title="Prettywell Glow Ahead, Kediri"
              allowFullScreen
            />
          </div>
        </Reveal>
      </section>

      {/* Marketplaces */}
      <section className="bg-bone/40 border-y border-line">
        <div className="container-bleed py-14 lg:py-20">
          <div className="grid grid-cols-12 gap-x-6 gap-y-6 mb-10 lg:mb-12">
            <Reveal className="col-span-12 md:col-span-7">
              <div className="eyebrow text-brand mb-3">{t.ecomEyebrow}</div>
              <h2 className="font-display text-3xl md:text-4xl lg:text-5xl tracking-tight balance">
                {t.ecomTitle}
              </h2>
            </Reveal>
            <Reveal className="col-span-12 md:col-span-4 md:col-start-9 self-end" delay={0.05}>
              <p className="text-sm text-ink-muted leading-relaxed pretty">
                {t.ecomBody}
              </p>
            </Reveal>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-px bg-line border border-line">
            {marketplaces.map((m) => (
              <a
                key={m.name}
                href={m.href}
                target="_blank"
                rel="noreferrer noopener"
                className="bg-paper hover:bg-brand-tint transition-colors p-5 lg:p-7 flex flex-col items-start gap-3 group min-h-[148px]"
              >
                <span className="eyebrow text-ink-soft">{m.name}</span>
                <span className="font-display text-xl md:text-2xl tracking-tight">
                  prettywell.co
                </span>
                <ArrowUpRight className="h-4 w-4 mt-auto text-ink-soft group-hover:text-brand transition-colors" />
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* Contact details + Form */}
      <section className="container-bleed py-16 lg:py-24">
        <div className="grid grid-cols-12 gap-x-6 gap-y-14">
          {/* Contact details */}
          <div className="col-span-12 lg:col-span-5">
            <Reveal>
              <div className="eyebrow text-brand mb-3">{t.contactEyebrow}</div>
              <h2 className="font-display text-3xl md:text-4xl lg:text-5xl tracking-tight balance">
                {t.contactTitle}
              </h2>
              <p className="mt-4 text-ink-muted leading-relaxed pretty max-w-prose">
                {t.contactBody}
              </p>
            </Reveal>

            <div className="mt-10 space-y-8">
              <ContactRow
                icon={<MessageCircle className="h-4 w-4" />}
                label={t.whatsapp}
              >
                <a
                  href="https://wa.me/62811354488"
                  target="_blank"
                  rel="noreferrer noopener"
                  className="link-underline tap"
                >
                  +62 811 354 488
                </a>
                <br />
                <span className="text-ink-soft text-xs">{t.whatsappBody}</span>
              </ContactRow>

              <ContactRow icon={<Phone className="h-4 w-4" />} label={t.phone}>
                <a href="tel:+62811354488" className="link-underline tap">
                  0811 354 488
                </a>
              </ContactRow>

              <ContactRow icon={<Mail className="h-4 w-4" />} label={t.email}>
                <a href="mailto:halo@prettywell.co" className="link-underline tap">
                  halo@prettywell.co
                </a>
                <br />
                <a
                  href="mailto:return@prettywell.co"
                  className="link-underline tap mt-4 inline-block text-ink-soft text-sm"
                >
                  return@prettywell.co
                </a>
              </ContactRow>

              <ContactRow icon={<MapPin className="h-4 w-4" />} label={t.studio}>
                Prettywell Glow Ahead
                <br />
                {t.locationAddress}
              </ContactRow>
            </div>
          </div>

          {/* Form */}
          <div className="col-span-12 lg:col-span-6 lg:col-start-7">
            <Reveal>
              <div className="eyebrow text-ink-soft mb-3">{t.formEyebrow}</div>
              <h3 className="font-display text-2xl md:text-3xl tracking-tight">
                {t.formTitle}
              </h3>
              <p className="mt-3 text-ink-muted leading-relaxed pretty max-w-prose text-sm">
                {t.formBody}
              </p>
            </Reveal>

            <div className="mt-8">
              {done ? (
                <div className="border border-line p-10 bg-bone/40">
                  <div className="font-display text-3xl">{t.thanks}</div>
                  <p className="mt-3 text-ink-muted">{t.thanksBody}</p>
                </div>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setDone(true);
                  }}
                  className="space-y-6"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2">
                    <Field label={t.name}>
                      <Input required />
                    </Field>
                    <Field label={t.email}>
                      <Input type="email" required />
                    </Field>
                  </div>
                  <Field label={t.topic}>
                    <Input required placeholder={t.topicPlaceholder} />
                  </Field>
                  <Field label={t.message}>
                    <textarea
                      required
                      rows={5}
                      className="w-full bg-transparent border-b border-ink/20 py-2 text-sm focus:border-brand outline-none transition-colors resize-none"
                    />
                  </Field>
                  <Button type="submit" size="lg">
                    {t.send}
                  </Button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

function ContactRow({
  icon,
  label,
  children,
}: {
  icon: React.ReactNode;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex gap-4">
      <div className="shrink-0 inline-flex h-9 w-9 items-center justify-center bg-brand-tint text-brand">
        {icon}
      </div>
      <div className="min-w-0">
        <div className="eyebrow text-ink-soft">{label}</div>
        <div className="mt-1 text-ink leading-relaxed">{children}</div>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="block eyebrow text-ink-soft mb-1">{label}</span>
      {children}
    </label>
  );
}
