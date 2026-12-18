"use client";

import { useEffect, useId, useState } from "react";
import { ArrowUpRight, Mail, MapPin, MessageCircle, Phone, Send } from "lucide-react";
import { useLocale } from "@/lib/locale-provider";
import { useSiteContact } from "@/components/common/site-contact";
import { displayWhatsApp, localWhatsApp } from "@/lib/site-chrome";
import { PageHeader } from "@/components/products/page-header";
import { Reveal } from "@/components/common/scroll-reveal";
import { cn } from "@/lib/utils";
import { studioEmbedSrc, type StudioLocation } from "@/lib/studio-location";
import { pick, type L } from "@/lib/pages/schema";
import { CONTACT_DEFAULTS, safeEmail, type ContactContent } from "@/lib/pages/contact";


type TopicKey = "skin" | "order" | "return" | "partner";

const copy = {
  id: {
    eyebrow: "Kontak",
    title: ["Ada pertanyaan?", "Kami yang balas."],
    subtitle: "Bukan bot. Tim kami sendiri yang membaca dan membalas, dari studio kami di Kediri.",
    fastest: "Paling cepat",
    waTitle: "Chat di WhatsApp",
    waBody: "Konsultasi kulit, cek pesanan, atau tanya produk. Ceritakan kondisi kulitmu, kami bantu pilihkan.",
    waCta: "Mulai chat",
    hours: "Senin sampai Sabtu, 09.00 sampai 16.00 WIB",
    openNow: "Online sekarang",
    closedNow: "Di luar jam kerja, dibalas di jam kerja berikutnya",
    phone: "Telepon",
    email: "Email",
    emailNote: "Pertanyaan umum dan kerja sama",
    returnEmail: "Pengembalian",
    returnNote: "Sertakan nomor pesanan dan foto produk",
    formEyebrow: "Tulis pesan",
    formTitle: "Ceritakan dulu, kirim lewat mana saja.",
    formBody:
      "Isi di sini, lalu pilih WhatsApp atau email. Pesannya kami siapkan, kamu tinggal tekan kirim di aplikasinya.",
    name: "Nama",
    namePh: "Nama kamu",
    topic: "Topik",
    topics: { skin: "Konsultasi kulit", order: "Pesanan", return: "Pengembalian", partner: "Kerja sama" },
    orderNo: "Nomor pesanan",
    orderNoPh: "Contoh: PW-2412-0001",
    message: "Pesan",
    messagePh: "Tulis pertanyaan atau ceritakan kondisi kulitmu…",
    viaWa: "Kirim via WhatsApp",
    viaEmail: "Kirim via email",
    required: "Isi nama dan pesan dulu, ya.",
    studioEyebrow: "Studio",
    studioBody: "Studio dan workshop formulasi kami. Mau konsultasi langsung? Buat janji temu lewat WhatsApp dulu, ya.",
    directions: "Buka di Google Maps",
    shopEyebrow: "Marketplace resmi",
    shopTitle: "Lebih nyaman belanja di marketplace?",
    greeting: "Halo Prettywell, saya",
  },
  en: {
    eyebrow: "Contact",
    title: ["Got a question?", "We reply ourselves."],
    subtitle: "No bots. Our own team reads and answers every message, from our studio in Kediri.",
    fastest: "Fastest",
    waTitle: "Chat on WhatsApp",
    waBody: "Skin consultations, order checks, product questions. Tell us about your skin and we will help you choose.",
    waCta: "Start a chat",
    hours: "Monday to Saturday, 9am to 4pm Jakarta time",
    openNow: "Online now",
    closedNow: "Outside working hours, we reply next working day",
    phone: "Phone",
    email: "Email",
    emailNote: "General questions and partnerships",
    returnEmail: "Returns",
    returnNote: "Include your order number and a photo",
    formEyebrow: "Write to us",
    formTitle: "Tell us first, send it your way.",
    formBody:
      "Fill this in, then pick WhatsApp or email. We prepare the message; you just press send in the app.",
    name: "Name",
    namePh: "Your name",
    topic: "Topic",
    topics: { skin: "Skin consultation", order: "Order", return: "Return", partner: "Partnership" },
    orderNo: "Order number",
    orderNoPh: "e.g. PW-2412-0001",
    message: "Message",
    messagePh: "Ask a question or tell us about your skin…",
    viaWa: "Send via WhatsApp",
    viaEmail: "Send via email",
    required: "Please add your name and a message.",
    studioEyebrow: "Studio",
    studioBody: "Our studio and formulation workshop. Want to consult in person? Book ahead on WhatsApp first.",
    directions: "Open in Google Maps",
    shopEyebrow: "Official marketplaces",
    shopTitle: "Prefer shopping on a marketplace?",
    greeting: "Hi Prettywell, I'm",
  },
} as const;

/** Mon to Sat, 09:00 to 16:00 in Jakarta, whatever the visitor's own time zone. */
function isOpenNow(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Jakarta",
    weekday: "short",
    hour: "2-digit",
    hour12: false,
  }).formatToParts(now);
  const day = parts.find((p) => p.type === "weekday")?.value;
  const hour = Number(parts.find((p) => p.type === "hour")?.value);
  return day !== "Sun" && hour >= 9 && hour < 16;
}

const box =
  "w-full rounded-lg border border-line bg-white/70 px-3.5 text-[15px] text-ink outline-none transition-[border-color,box-shadow] duration-200 placeholder:text-ink-soft/70 hover:border-ink/30 focus:border-brand focus:shadow-[0_0_0_3px_color-mix(in_oklch,var(--brand)_14%,transparent)]";

export function ContactView({
  content: p,
  studio,
  shops,
}: {
  content: ContactContent;
  studio: StudioLocation;
  shops: { name: string; href: string }[];
}) {
  const { locale } = useLocale();
  const t = (v: L) => pick(v, locale);
  const c = {
    ...copy[locale],
    eyebrow: t(p.header.eyebrow),
    title: [t(p.header.titleTop), t(p.header.titleBottom)],
    subtitle: t(p.header.subtitle),
    fastest: t(p.whatsapp.eyebrow),
    waTitle: t(p.whatsapp.title),
    waBody: t(p.whatsapp.body),
    waCta: t(p.whatsapp.cta),
    hours: t(p.whatsapp.hours),
    emailNote: t(p.channels.emailNote),
    returnNote: t(p.channels.returnNote),
    studioEyebrow: t(p.studio.eyebrow),
    studioBody: t(p.studio.body),
    formEyebrow: t(p.form.eyebrow),
    formTitle: t(p.form.title),
    formBody: t(p.form.body),
    shopEyebrow: t(p.shops.eyebrow),
    shopTitle: t(p.shops.title),
  };
  const { whatsapp: WA_NUMBER, email: EMAIL } = useSiteContact();
  const RETURN_EMAIL = safeEmail(p.channels.returnEmail) ?? CONTACT_DEFAULTS.channels.returnEmail;
  const uid = useId();

  // Computed after mount so server and client markup agree.
  const [open, setOpen] = useState<boolean | null>(null);
  useEffect(() => {
    setOpen(isOpenNow());
    const t = setInterval(() => setOpen(isOpenNow()), 60_000);
    return () => clearInterval(t);
  }, []);

  const [name, setName] = useState("");
  const [topic, setTopic] = useState<TopicKey>("skin");
  const [orderNo, setOrderNo] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);

  const compose = () => {
    const lines = [
      `${c.greeting} ${name.trim()}.`,
      `${c.topic}: ${c.topics[topic]}`,
      ...(orderNo.trim() && (topic === "order" || topic === "return") ? [`${c.orderNo}: ${orderNo.trim()}`] : []),
      "",
      message.trim(),
    ];
    return lines.join("\n");
  };
  const valid = () => {
    const ok = name.trim() !== "" && message.trim() !== "";
    setError(!ok);
    return ok;
  };
  const sendWa = () => {
    if (!valid()) return;
    window.open(`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(compose())}`, "_blank", "noopener");
  };
  const sendEmail = () => {
    if (!valid()) return;
    const to = topic === "return" ? RETURN_EMAIL : EMAIL;
    const subject = `${c.topics[topic]}${orderNo.trim() ? ` (${orderNo.trim()})` : ""}, ${name.trim()}`;
    window.location.href = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(compose())}`;
  };

  return (
    <>
      <PageHeader eyebrow={c.eyebrow} title={[...c.title]} subtitle={c.subtitle} />

      {/* Fastest route first: WhatsApp, then the direct lines */}
      <section className="container-bleed pt-10 lg:pt-14">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
          <Reveal className="lg:col-span-7">
            <div className="relative flex h-full flex-col overflow-hidden rounded-3xl bg-brand p-7 text-paper sm:p-10">
              <MessageCircle
                aria-hidden
                className="pointer-events-none absolute -bottom-10 -right-10 h-56 w-56 text-paper/[0.07]"
                strokeWidth={1.25}
              />
              <span className="eyebrow text-paper/70">{c.fastest}</span>
              <h2 className="mt-4 font-display text-4xl tracking-tight text-paper md:text-5xl">{c.waTitle}</h2>
              <p className="mt-4 max-w-md leading-relaxed text-paper/80 pretty">{c.waBody}</p>

              <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-4 sm:mt-auto sm:pt-10">
                <a
                  href={`https://wa.me/${WA_NUMBER}`}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex h-12 items-center gap-2 rounded-full bg-paper px-6 text-sm font-medium text-brand transition-colors duration-200 hover:bg-brand-tint"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden />
                  {c.waCta}
                  <ArrowUpRight className="h-4 w-4" aria-hidden />
                </a>
                <div className="text-sm">
                  <p className="tabular-nums">{displayWhatsApp(WA_NUMBER)}</p>
                  <p className="text-paper/70">{c.hours}</p>
                </div>
              </div>

              {open !== null && (
                <p className="mt-6 inline-flex items-center gap-2 self-start rounded-full bg-paper/10 px-3 py-1.5 text-xs" aria-live="polite">
                  <span
                    aria-hidden
                    className={cn("h-2 w-2 rounded-full", open ? "bg-[oklch(80%_0.17_145)]" : "bg-paper/50")}
                  />
                  {open ? c.openNow : c.closedNow}
                </p>
              )}
            </div>
          </Reveal>

          <Reveal className="lg:col-span-5" delay={0.06}>
            <ul className="h-full divide-y divide-line rounded-3xl border border-line">
              <ContactLine icon={Mail} label={c.email} note={c.emailNote} href={`mailto:${EMAIL}`} value={EMAIL} />
              <ContactLine
                icon={Mail}
                label={c.returnEmail}
                note={c.returnNote}
                href={`mailto:${RETURN_EMAIL}`}
                value={RETURN_EMAIL}
              />
              <ContactLine icon={Phone} label={c.phone} note={c.hours} href={`tel:+${WA_NUMBER}`} value={localWhatsApp(WA_NUMBER)} />
            </ul>
          </Reveal>
        </div>
      </section>

      {/* Studio + map */}
      <section className="mt-20 border-y border-line bg-bone/40 lg:mt-28">
        <div className="container-bleed grid grid-cols-1 gap-x-12 gap-y-8 py-20 lg:grid-cols-12 lg:py-24">
          <Reveal className="lg:col-span-4">
            <div className="eyebrow text-brand">{c.studioEyebrow}</div>
            <h2 className="mt-4 font-display text-4xl tracking-tight md:text-5xl">{studio.name}</h2>
            <p className="mt-4 max-w-prose leading-relaxed text-ink-muted pretty">{c.studioBody}</p>
            <p className="mt-5 flex items-start gap-2.5 text-sm text-ink">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand" aria-hidden />
              {studio.address}
            </p>
            <a
              href={studio.mapsUrl}
              target="_blank"
              rel="noreferrer noopener"
              className="mt-6 inline-flex h-11 items-center gap-1.5 rounded-full border border-ink/15 px-5 text-sm font-medium text-ink transition-colors duration-200 hover:border-brand hover:text-brand"
            >
              {c.directions}
              <ArrowUpRight className="h-4 w-4" aria-hidden />
            </a>
          </Reveal>
          <Reveal className="lg:col-span-8" delay={0.06}>
            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-line bg-bone sm:aspect-[16/9]">
              <iframe
                src={studioEmbedSrc(studio)}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="absolute inset-0 h-full w-full"
                title={`${studio.name}, ${studio.address}`}
                allowFullScreen
              />
            </div>
          </Reveal>
        </div>
      </section>

      {/* Compose: honest hand-off to WhatsApp or email, nothing pretends to be sent */}
      <section className="container-bleed py-20 lg:py-28">
        <div className="grid grid-cols-1 gap-x-12 gap-y-10 lg:grid-cols-12">
          <Reveal className="lg:col-span-5">
            <div className="eyebrow text-brand">{c.formEyebrow}</div>
            <h2 className="mt-4 font-display text-4xl tracking-tight balance md:text-5xl">{c.formTitle}</h2>
            <p className="mt-4 max-w-prose leading-relaxed text-ink-muted pretty">{c.formBody}</p>
          </Reveal>

          <Reveal className="lg:col-span-7" delay={0.06}>
            <form
              noValidate
              onSubmit={(e) => {
                e.preventDefault();
                sendWa();
              }}
              className="space-y-5"
            >
              <fieldset>
                <legend className="mb-2 text-[13px] font-medium text-ink-muted">{c.topic}</legend>
                <div className="flex flex-wrap gap-2">
                  {(Object.keys(c.topics) as TopicKey[]).map((k) => (
                    <button
                      key={k}
                      type="button"
                      aria-pressed={topic === k}
                      onClick={() => setTopic(k)}
                      className={cn(
                        "inline-flex h-10 items-center rounded-full border px-4 text-sm transition-colors duration-200",
                        topic === k ? "border-brand bg-brand text-paper" : "border-line text-ink hover:border-brand",
                      )}
                    >
                      {c.topics[k]}
                    </button>
                  ))}
                </div>
              </fieldset>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor={`${uid}-name`} className="mb-1.5 block text-[13px] font-medium text-ink-muted">
                    {c.name}
                  </label>
                  <input
                    id={`${uid}-name`}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={c.namePh}
                    autoComplete="name"
                    className={cn(box, "h-12", error && !name.trim() && "border-brand")}
                  />
                </div>
                {(topic === "order" || topic === "return") && (
                  <div>
                    <label htmlFor={`${uid}-order`} className="mb-1.5 block text-[13px] font-medium text-ink-muted">
                      {c.orderNo}
                    </label>
                    <input
                      id={`${uid}-order`}
                      value={orderNo}
                      onChange={(e) => setOrderNo(e.target.value)}
                      placeholder={c.orderNoPh}
                      className={cn(box, "h-12")}
                    />
                  </div>
                )}
              </div>

              <div>
                <label htmlFor={`${uid}-msg`} className="mb-1.5 block text-[13px] font-medium text-ink-muted">
                  {c.message}
                </label>
                <textarea
                  id={`${uid}-msg`}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  rows={5}
                  placeholder={c.messagePh}
                  className={cn(box, "resize-y py-3 leading-relaxed", error && !message.trim() && "border-brand")}
                />
              </div>

              {error && (
                <p role="alert" className="text-sm text-brand">
                  {c.required}
                </p>
              )}

              <div className="flex flex-wrap gap-3 pt-1">
                <button
                  type="submit"
                  className="inline-flex h-12 items-center gap-2 rounded-full bg-brand px-6 text-sm font-medium text-paper transition-colors duration-200 hover:bg-brand-ink"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden />
                  {c.viaWa}
                </button>
                <button
                  type="button"
                  onClick={sendEmail}
                  className="inline-flex h-12 items-center gap-2 rounded-full border border-ink/15 px-6 text-sm font-medium text-ink transition-colors duration-200 hover:border-brand hover:text-brand"
                >
                  <Send className="h-4 w-4" aria-hidden />
                  {c.viaEmail}
                </button>
              </div>
            </form>
          </Reveal>
        </div>
      </section>

      {/* Marketplaces: only the ones with a real store link */}
      {shops.length > 0 && (
        <section className="container-bleed py-16 lg:py-20">
          <Reveal className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="eyebrow text-brand">{c.shopEyebrow}</div>
              <h2 className="mt-3 font-display text-3xl tracking-tight md:text-4xl">{c.shopTitle}</h2>
            </div>
          </Reveal>
          <ul className="mt-8 flex flex-wrap gap-3">
            {shops.map((m) => (
              <li key={m.name}>
                <a
                  href={m.href}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="group inline-flex h-14 items-center gap-3 rounded-full border border-line bg-paper pl-5 pr-4 transition-colors duration-200 hover:border-brand"
                >
                  <span className="font-medium text-ink">{m.name}</span>
                  <span className="text-sm text-ink-soft">@{handle(m.href)}</span>
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-brand-tint text-brand transition-colors group-hover:bg-brand group-hover:text-paper">
                    <ArrowUpRight className="h-4 w-4" aria-hidden />
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

/** The shop's handle from its URL: the last path segment, without a leading @. */
function handle(href: string) {
  try {
    const seg = new URL(href).pathname.split("/").filter(Boolean).pop() ?? "";
    return seg.replace(/^@/, "");
  } catch {
    return "";
  }
}

function ContactLine({
  icon: Icon,
  label,
  note,
  href,
  value,
}: {
  icon: typeof Mail;
  label: string;
  note: string;
  href: string;
  value: string;
}) {
  return (
    <li>
      <a href={href} className="group flex items-center gap-4 px-6 py-5 transition-colors hover:bg-brand-tint/60 sm:px-7">
        <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-tint text-brand">
          <Icon className="h-4 w-4" aria-hidden />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-xs text-ink-soft">{label}</span>
          <span className="block truncate font-medium text-ink group-hover:text-brand">{value}</span>
          <span className="block text-xs text-ink-soft">{note}</span>
        </span>
        <ArrowUpRight className="h-4 w-4 shrink-0 text-ink-soft transition-colors group-hover:text-brand" aria-hidden />
      </a>
    </li>
  );
}
