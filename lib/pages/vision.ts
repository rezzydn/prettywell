import { headerFields, l, type PageSchema } from "@/lib/pages/schema";

/** Replaced with the cheapest live product price on /vision. */
export const PRICE_TOKEN = "{harga}";

export const VISION_SCHEMA: PageSchema = {
  slug: "vision",
  path: "/vision",
  name: "Visi & Misi",
  description: "Misi, empat janji dengan foto, dan penutup.",
  sections: [
    { id: "header", title: "Judul halaman", fields: headerFields() },
    {
      id: "mission",
      title: "Misi",
      hint: "Blok plum di bawah judul.",
      fields: [
        { type: "text", key: "eyebrow", label: "Label kecil" },
        { type: "text", key: "quote", label: "Kalimat misi", multiline: true },
        { type: "text", key: "note", label: "Catatan kecil" },
      ],
    },
    {
      id: "vision",
      title: "Visi",
      fields: [
        { type: "text", key: "eyebrow", label: "Label kecil" },
        { type: "text", key: "title", label: "Judul" },
        { type: "text", key: "lead", label: "Paragraf", multiline: true },
        {
          type: "list",
          key: "pillars",
          label: "Janji",
          item: "janji",
          min: 1,
          max: 6,
          fields: [
            { type: "text", key: "kicker", label: "Label" },
            { type: "text", key: "title", label: "Judul" },
            {
              type: "text",
              key: "body",
              label: "Paragraf",
              multiline: true,
              hint: `Tulis ${PRICE_TOKEN} untuk harga produk termurah saat ini`,
            },
            { type: "image", key: "image", label: "Foto", aspect: "aspect-[3/2]" },
          ],
        },
      ],
    },
    {
      id: "close",
      title: "Penutup",
      fields: [
        { type: "text", key: "titleTop", label: "Judul baris 1" },
        { type: "text", key: "titleBottom", label: "Judul baris 2", hint: "Tampil miring, warna brand" },
        { type: "text", key: "body", label: "Paragraf", multiline: true },
        { type: "text", key: "primaryLabel", label: "Tombol utama" },
        { type: "link", key: "primaryHref", label: "Tautan tombol utama" },
        { type: "text", key: "secondaryLabel", label: "Tombol kedua" },
        { type: "link", key: "secondaryHref", label: "Tautan tombol kedua" },
      ],
    },
  ],
};

export const VISION_DEFAULTS = {
  header: {
    eyebrow: l("Visi & Misi", "Vision & Mission"),
    titleTop: l("Mimpi yang lebih", "A dream bigger"),
    titleBottom: l("besar dari rak.", "than the shelf."),
    subtitle: l(
      "Satu misi yang kami pegang, dan empat janji yang kami timbang setiap kali memutuskan formula atau harga.",
      "One mission we hold on to, and four promises we weigh every time we decide on a formula or a price.",
    ),
  },
  mission: {
    eyebrow: l("Misi kami", "Our mission"),
    quote: l(
      "Menemani setiap anak muda Indonesia, dari bangku sekolah sampai hari pertama kerja.",
      "Being there for every young Indonesian, from school days to the first day at work.",
    ),
    note: l("Kalimat yang kami baca sebelum setiap rilis produk.", "The line we read before every product release."),
  },
  vision: {
    eyebrow: l("Visi kami", "Our vision"),
    title: l("Empat janji, ditimbang bersama.", "Four promises, weighed together."),
    lead: l(
      "Bukan hanya yang paling menguntungkan. Setiap keputusan formula atau harga harus lolos keempatnya.",
      "Not just the most profitable one. Every formula or pricing decision has to pass all four.",
    ),
    pillars: [
      {
        kicker: l("Harga masuk akal", "Sensibly priced"),
        title: l("Pas untuk kantong sehari-hari.", "Made for an everyday budget."),
        body: l(
          `Produk kami mulai ${PRICE_TOKEN}. Kami lahir dari #skincarekantongpelajar, dan janji itu masih kami pegang.`,
          `Our products start at ${PRICE_TOKEN}. We started as #skincarekantongpelajar, and we still keep that promise.`,
        ),
        image: "vision/siswa-sma.jpg",
      },
      {
        kicker: l("Bahan transparan", "Transparent"),
        title: l("Terbuka, dan lembut di kulit.", "Open, and gentle on skin."),
        body: l(
          "Komposisi lengkap ada di setiap halaman produk. Setiap formula dicoba dan diuji sebelum sampai ke kulitmu.",
          "Full ingredient lists are on every product page. Every formula is tried and tested before it reaches your skin.",
        ),
        image: "vision/lab-formulate.jpg",
      },
      {
        kicker: l("Benar-benar bekerja", "Actually works"),
        title: l("Hasil nyata, bukan sekadar enak dipakai.", "Real results, not just a nice feel."),
        body: l(
          "Kamu pantas mendapatkan produk yang memberi hasil, bukan hanya tekstur yang nyaman. Itu standar pertama kami.",
          "You deserve products that deliver, not just a pleasant texture. That is our first standard.",
        ),
        image: "vision/before-after.png",
      },
      {
        kicker: l("Percaya diri", "Confidence"),
        title: l("Lepas dari rasa minder.", "Break free from insecurity."),
        body: l(
          "Kami ingin membantumu mendapatkan kembali kepercayaan diri, satu rutinitas, satu malam, pelan-pelan.",
          "We want to help you win back your confidence, one routine, one evening, at a time.",
        ),
        image: "vision/model-campaign.jpg",
      },
    ],
  },
  close: {
    titleTop: l("Lihat janjinya", "See the promise"),
    titleBottom: l("di rak kami.", "on our shelf."),
    body: l(
      "Setiap produk adalah bukti dari empat janji di atas. Mulai dari satu, rasakan sendiri.",
      "Every product is proof of the four promises above. Start with one and feel it yourself.",
    ),
    primaryLabel: l("Jelajahi produk", "Explore products"),
    primaryHref: "/products",
    secondaryLabel: l("Cari sesuai kulitmu", "Find by skin concern"),
    secondaryHref: "/#cari-sesuai-kulit",
  },
};

export type VisionContent = typeof VISION_DEFAULTS;

/** Fill in the live price; without one, drop the sentence that quotes it. */
export function fillPrice(text: string, price: string | null) {
  if (!text.includes(PRICE_TOKEN)) return text;
  if (price) return text.split(PRICE_TOKEN).join(price);
  return text.replace(/[^.!?]*\{harga\}[^.!?]*[.!?]?\s*/g, "").trim();
}
