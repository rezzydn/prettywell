"use client";

import Link from "next/link";
import { ArrowUpRight, Quote } from "lucide-react";
import { useLocale } from "@/lib/locale-provider";
import { PageHeader } from "@/components/products/page-header";
import { Reveal } from "@/components/common/scroll-reveal";
import { ParallaxImage } from "@/components/common/parallax";
import { assetUrl } from "@/lib/assets";

const content = {
  id: {
    eyebrow: "Visi & Misi",
    title: ["Mimpi yang", "lebih besar", "dari rak."],
    subtitle:
      "Empat janji untuk anak muda Indonesia, dan satu kalimat misi yang kami baca tiap kali memulai formulasi baru.",
    visionEyebrow: "Visi Prettywell",
    visionLead:
      "Visi kami patah jadi empat janji konkret. Setiap kali memutuskan formulasi atau harga, kami menimbang keempatnya, bukan hanya yang paling menguntungkan.",
    pillars: [
      {
        n: "01",
        kicker: "Sensibly priced",
        title: "Harga yang masuk akal, untuk kantong sehari-hari.",
        body: "Mulai Rp18.000 untuk masker, dan paket hemat paling mahal sekitar Rp115.000. Kami lahir dari #skincarekantongpelajar dan masih memegang janji itu.",
        image: assetUrl("vision/siswa-sma.jpg"),
      },
      {
        n: "02",
        kicker: "Transparent ingredients",
        title: "Transparansi dan bahan yang lembut.",
        body: "Kami berdiri pada transparansi dan bahan yang lembut. Setiap formulasi sudah dicoba dan diuji sebelum sampai ke kulitmu.",
        image: assetUrl("vision/lab-formulate.jpg"),
      },
      {
        n: "03",
        kicker: "Skincare that works",
        title: "Skincare yang benar-benar bekerja.",
        body: "Kamu pantas mendapatkan produk yang memberi hasil nyata, bukan sekadar terasa enak di kulit. Kami merilis catatan formulasi setiap kali ada produk baru.",
        image: assetUrl("vision/before-after.png"),
      },
      {
        n: "04",
        kicker: "Bebas dari rasa tidak percaya diri",
        title: "Lepas dari rasa minder.",
        body: "Kami membantu pelanggan kami mendapatkan kembali kepercayaan diri, satu rutinitas pelan-pelan, satu malam pelan-pelan.",
        image: assetUrl("vision/model-campaign.jpg"),
      },
    ],
    missionEyebrow: "Misi Prettywell",
    mission:
      "Menemani setiap anak muda Indonesia, dari bangku sekolah sampai hari pertama kerja.",
    missionAttr: "Tagline misi yang kami baca sebelum tiap rilis.",
    ctaTitle: "Mau lihat janji ini di rak?",
    ctaBody:
      "Setiap produk di rak kami adalah bukti dari empat pilar di atas. Mulai dari satu, lihat sendiri.",
    ctaLabel: "Jelajahi produk",
  },
  en: {
    eyebrow: "Vision & Mission",
    title: ["A dream", "bigger than", "the shelf."],
    subtitle:
      "Four promises to young Indonesians, and one sentence of mission we read before every new formulation.",
    visionEyebrow: "Our Vision",
    visionLead:
      "Our vision splits into four concrete promises. Every time we decide on a formula or a price, we weigh all four, not just the most profitable one.",
    pillars: [
      {
        n: "01",
        kicker: "Sensibly priced",
        title: "Sensibly priced, for an everyday budget.",
        body: "From Rp18,000 for a mask, and our biggest bundle is around Rp115,000. We started as #skincarekantongpelajar and still keep that promise.",
        image: assetUrl("vision/siswa-sma.jpg"),
      },
      {
        n: "02",
        kicker: "Transparent ingredients",
        title: "Transparency and gentle ingredients.",
        body: "We stand for transparency and gentle ingredients. Every formulation is tried and tested before it lands on your skin.",
        image: assetUrl("vision/lab-formulate.jpg"),
      },
      {
        n: "03",
        kicker: "Skincare that works",
        title: "You deserve skincare that works.",
        body: "You deserve products that deliver real results, not just a nice texture on the skin. We publish formulation notes with every new release.",
        image: assetUrl("vision/before-after.png"),
      },
      {
        n: "04",
        kicker: "Free from insecurity",
        title: "Break free from insecurity.",
        body: "We help our customers gain back their self-confidence, one slow routine at a time, one slow evening at a time.",
        image: assetUrl("vision/model-campaign.jpg"),
      },
    ],
    missionEyebrow: "Our Mission",
    mission:
      "Being there for every young Indonesian, from school days to the first day at work.",
    missionAttr: "The mission tagline we read before every release.",
    ctaTitle: "Want to see this promise on the shelf?",
    ctaBody:
      "Every product on our shelf is proof of the four pillars above. Start with one, see for yourself.",
    ctaLabel: "Explore products",
  },
} as const;

export function VisionView() {
  const { locale } = useLocale();
  const c = content[locale];

  return (
    <>
      <PageHeader
        eyebrow={c.eyebrow}
        title={[...c.title]}
        subtitle={c.subtitle}
      />

      {/* Vision pillars */}
      <section className="container-bleed py-16 lg:py-24">
        <div className="grid grid-cols-12 gap-x-6 gap-y-10 mb-14 lg:mb-20">
          <Reveal className="col-span-12 md:col-span-4">
            <div className="eyebrow text-brand mb-3">{c.visionEyebrow}</div>
            <h2 className="font-display text-3xl md:text-5xl tracking-tight balance">
              {locale === "id" ? "Empat janji." : "Four promises."}
            </h2>
          </Reveal>
          <Reveal className="col-span-12 md:col-span-7 md:col-start-6" delay={0.05}>
            <p className="text-ink-muted leading-relaxed pretty max-w-prose">
              {c.visionLead}
            </p>
          </Reveal>
        </div>

        <ol className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-16 lg:gap-y-20">
          {c.pillars.map((p, i) => (
            <Reveal
              key={p.n}
              delay={0.05 + (i % 2) * 0.04}
              className={i % 2 === 1 ? "md:mt-20" : ""}
            >
              <article>
                <ParallaxImage
                  src={p.image}
                  className="aspect-[4/5] bg-bone"
                  speed={0.22}
                />
                <div className="mt-6 flex items-baseline gap-4">
                  <span className="font-display text-3xl text-brand tabular-nums shrink-0">
                    {p.n}
                  </span>
                  <span className="eyebrow text-ink-soft">{p.kicker}</span>
                </div>
                <h3 className="mt-3 font-display text-2xl md:text-3xl tracking-tight balance">
                  {p.title}
                </h3>
                <p className="mt-3 text-ink-muted leading-relaxed pretty max-w-prose">
                  {p.body}
                </p>
              </article>
            </Reveal>
          ))}
        </ol>
      </section>

      {/* Mission pull-quote */}
      <section className="bg-brand text-paper relative overflow-hidden">
        <div className="container-bleed py-20 lg:py-28 relative">
          <Quote
            className="absolute left-6 top-12 lg:left-12 lg:top-16 h-16 w-16 lg:h-24 lg:w-24 text-paper/15"
            aria-hidden
          />
          <Reveal>
            <div className="max-w-4xl mx-auto text-center">
              <div className="eyebrow text-paper/70 mb-8">{c.missionEyebrow}</div>
              <p className="font-display italic font-light text-3xl md:text-5xl lg:text-6xl leading-[1.1] tracking-tight balance">
                &ldquo;{c.mission}&rdquo;
              </p>
              <div className="mt-10 text-sm text-paper/80">{c.missionAttr}</div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* CTA */}
      <section>
        <div className="container-bleed py-16 lg:py-20 grid grid-cols-12 gap-x-6 gap-y-8 items-center">
          <div className="col-span-12 lg:col-span-7">
            <h2 className="font-display text-3xl md:text-5xl tracking-tight balance max-w-2xl">
              {c.ctaTitle}
            </h2>
            <p className="mt-4 text-ink-muted max-w-prose pretty">{c.ctaBody}</p>
          </div>
          <div className="col-span-12 lg:col-span-5 lg:flex lg:justify-end">
            <Link
              href="/products"
              className="inline-flex items-center gap-2 bg-ink text-paper px-7 h-12 hover:bg-brand transition-colors text-sm font-medium"
            >
              {c.ctaLabel}
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
