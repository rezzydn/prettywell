"use client";

import Link from "next/link";
import { ArrowUpRight, Quote } from "lucide-react";
import { useLocale } from "@/lib/locale-provider";
import { PageHeader } from "@/components/products/page-header";
import { Reveal } from "@/components/common/scroll-reveal";
import { Parallax } from "@/components/common/parallax";

const content = {
  id: {
    eyebrow: "Tentang Kami",
    title: ["Skincare yang", "mendengarkan."],
    subtitle:
      "Prettywell Official, brand lokal yang lahir dari kamar kos pelajar, dengan satu keyakinan, skincare efektif tidak harus mahal.",
    storyEyebrow: "Asal mula",
    storyYear: "Juni 2020",
    storyTitle: "Lahir dari kamar kos minimalis.",
    storyParas: [
      "Prettywell didirikan pada Juni 2020 oleh Intan Kurnia Isabela dari sebuah kamar kos minimalis di dekat kampus, dengan modal yang sangat terbatas. Idenya sederhana, menciptakan produk skincare yang efektif sekaligus murah, untuk anak SMA dan mahasiswa.",
      "Saat itu, masih sangat sedikit brand lokal yang benar-benar sesuai dengan kantong pelajar. Dengan tekad menjawab keresahan teman-teman sebayanya, Intan menggulirkan tagline yang sampai sekarang menjadi janji kami, \u201Cskincare untuk pelajar, skincare kantong pelajar\u201D.",
      "Selama dua tahun pertama, Prettywell tumbuh bersama lebih dari 1.000 pejuang jerawat di Indonesia. Sampai hari ini, kami berkomitmen pada efektivitas formula, pelayanan konsultasi yang menyenangkan, dan terus mendengarkan setiap masukan dari pelanggan.",
    ],
    quote:
      "The ability to be a good listener makes you a good seller.",
    quoteAttr: "Intan Kurnia Isabela, Founder",
    valuesEyebrow: "Nilai kami",
    valuesTitle: "Tiga hal yang tidak kami kompromikan.",
    valuesIntro:
      "Prettywell percaya kosmetik harus memberikan hasil. Kami terus memformulasikan produk yang lembut sekaligus efektif, dengan formulasi paling mutakhir yang menyesuaikan kondisi kulit pelanggan. Kami melayani yang ingin tahu, yang paham bahwa skincare bukan tebak-tebakan.",
    values: [
      {
        kicker: "01",
        title: "Efektif lebih dulu.",
        body: "Setiap produk harus bekerja. Kami memilih bahan aktif yang sudah teruji dan menahan diri dari bahan yang hanya cantik di label.",
      },
      {
        kicker: "02",
        title: "Disesuaikan dengan kulitmu.",
        body: "Kami memperbarui formulasi berdasarkan kondisi kulit pelanggan yang nyata, bukan mengikuti tren marketing yang silih berganti.",
      },
      {
        kicker: "03",
        title: "Untuk yang ingin tahu.",
        body: "Dulu kami mulai untuk pelajar. Sekarang untuk siapa pun yang ingin memahami isi botolnya, bukan sekadar memakainya.",
      },
    ],
    tagline: "Formula jujur, harga masuk akal.",
    ctaTitle: "Mau tahu di balik formulasi kami?",
    ctaBody:
      "Kami menulis catatan formulasi setiap kali menerbitkan produk baru. Tanpa bahasa marketing, hanya alasan teknis di balik setiap bahan.",
    ctaLabel: "Jelajahi produk",
  },
  en: {
    eyebrow: "About Us",
    title: ["Skincare that", "actually listens."],
    subtitle:
      "Prettywell Official, a local brand born in a student dorm room, with one belief, effective skincare should not be expensive.",
    storyEyebrow: "Origin",
    storyYear: "June 2020",
    storyTitle: "Started in a small dorm room.",
    storyParas: [
      "Prettywell was founded in June 2020 by Intan Kurnia Isabela in a small dorm room near her campus, with very limited capital. The idea was simple, create skincare that is both effective and affordable for high school and university students.",
      "At the time, very few local brands were genuinely priced for student wallets. Determined to answer the worries of her own peers, Intan launched the tagline that is still our promise today, \u201Cskincare for students, priced for students\u201D.",
      "Through our first two years, Prettywell grew with more than 1,000 acne fighters across Indonesia. Today, we stay committed to formula effectiveness, a friendly consultation experience, and listening to every piece of customer feedback.",
    ],
    quote:
      "The ability to be a good listener makes you a good seller.",
    quoteAttr: "Intan Kurnia Isabela, Founder",
    valuesEyebrow: "Our values",
    valuesTitle: "Three things we never compromise.",
    valuesIntro:
      "Prettywell believes cosmetics should deliver on results. We work hard to create gentle yet effective products with up-to-date formulations that match real customer skin conditions. We serve the curious, the kind who understand that skincare is not guesswork.",
    values: [
      {
        kicker: "01",
        title: "Effective first.",
        body: "Every product has to work. We choose actives with real evidence and skip ingredients that only look good on the label.",
      },
      {
        kicker: "02",
        title: "Tuned to your skin.",
        body: "We update formulas based on real customer skin conditions, not whichever marketing trend is loudest this season.",
      },
      {
        kicker: "03",
        title: "For the curious.",
        body: "We started out for students. Today it is for anyone who wants to understand what is inside the bottle, not just spread it on their face.",
      },
    ],
    tagline: "Honest formulas, sensible prices.",
    ctaTitle: "Curious about what is inside our formulas?",
    ctaBody:
      "We publish formulation notes every time we ship a new product. No marketing fluff, just the technical reasons behind every ingredient.",
    ctaLabel: "Explore products",
  },
} as const;

export function AboutView() {
  const { locale } = useLocale();
  const c = content[locale];

  return (
    <>
      <PageHeader
        eyebrow={c.eyebrow}
        title={[...c.title]}
        subtitle={c.subtitle}
      />

      {/* Origin story */}
      <section className="container-bleed py-16 lg:py-24">
        <div className="grid grid-cols-12 gap-x-6 gap-y-10 max-w-6xl">
          <Reveal className="col-span-12 md:col-span-3">
            <div className="eyebrow text-brand">{c.storyEyebrow}</div>
            <Parallax speed={0.35} className="mt-3">
              <div className="font-display text-5xl md:text-6xl text-brand tabular-nums leading-none">
                {c.storyYear}
              </div>
            </Parallax>
          </Reveal>

          <div className="col-span-12 md:col-span-8 md:col-start-5">
            <Reveal>
              <h2 className="font-display text-3xl md:text-5xl tracking-tight balance">
                {c.storyTitle}
              </h2>
            </Reveal>
            <div className="mt-7 space-y-5 text-ink-muted leading-relaxed pretty max-w-prose">
              {c.storyParas.map((p, i) => (
                <Reveal key={i} delay={0.05 + i * 0.04}>
                  <p>{p}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Founder pull quote */}
      <section className="bg-brand text-paper relative overflow-hidden">
        <div className="container-bleed py-20 lg:py-28 relative">
          <Quote
            className="absolute left-6 top-12 lg:left-12 lg:top-16 h-16 w-16 lg:h-24 lg:w-24 text-paper/15"
            aria-hidden
          />
          <Reveal>
            <blockquote className="max-w-4xl mx-auto text-center">
              <p className="font-display italic font-light text-3xl md:text-5xl lg:text-6xl leading-[1.1] tracking-tight balance">
                &ldquo;{c.quote}&rdquo;
              </p>
              <footer className="mt-10 eyebrow text-paper/70">
                {c.quoteAttr}
              </footer>
            </blockquote>
          </Reveal>
        </div>
      </section>

      {/* Values */}
      <section className="container-bleed py-16 lg:py-24">
        <div className="grid grid-cols-12 gap-x-6 gap-y-10 max-w-6xl">
          <Reveal className="col-span-12 md:col-span-4">
            <div className="eyebrow text-brand mb-4">{c.valuesEyebrow}</div>
            <h2 className="font-display text-3xl md:text-5xl tracking-tight balance">
              {c.valuesTitle}
            </h2>
          </Reveal>

          <div className="col-span-12 md:col-span-7 md:col-start-6">
            <Reveal>
              <p className="text-ink-muted leading-relaxed pretty max-w-prose">
                {c.valuesIntro}
              </p>
            </Reveal>

            <ul className="mt-12 border-t border-line">
              {c.values.map((v, i) => (
                <Reveal key={v.kicker} delay={0.05 + i * 0.05}>
                  <li className="grid grid-cols-12 gap-4 py-8 border-b border-line">
                    <div className="col-span-2 md:col-span-2 eyebrow text-ink-soft tabular-nums pt-1">
                      {v.kicker}
                    </div>
                    <div className="col-span-10 md:col-span-10">
                      <h3 className="font-display text-2xl md:text-3xl tracking-tight">
                        {v.title}
                      </h3>
                      <p className="mt-3 text-ink-muted leading-relaxed pretty max-w-prose">
                        {v.body}
                      </p>
                    </div>
                  </li>
                </Reveal>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Tagline pull */}
      <section className="bg-bone/40 border-y border-line">
        <div className="container-bleed py-20 lg:py-28">
          <Reveal>
            <p className="font-display text-3xl md:text-5xl lg:text-6xl leading-[1.05] tracking-tight balance max-w-5xl">
              <span className="text-ink-soft">&ldquo;</span>
              {c.tagline}
              <span className="text-ink-soft">&rdquo;</span>
            </p>
            <div className="mt-6 eyebrow text-brand">
              {locale === "id" ? "Janji sejak 2020" : "Our promise since 2020"}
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
