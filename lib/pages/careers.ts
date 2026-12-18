import { headerFields, l, type PageSchema } from "@/lib/pages/schema";

export const CAREERS_SCHEMA: PageSchema = {
  slug: "careers",
  idOnly: true,
  path: "/careers",
  name: "Karier",
  description: "Halaman lowongan: kenapa kerja di Prettywell dan ajakan melamar. Lowongannya diatur di menu Karier.",
  sections: [
    { id: "header", title: "Judul halaman", fields: headerFields() },
    {
      id: "why",
      title: "Kenapa kerja di sini",
      fields: [
        { type: "text", key: "eyebrow", label: "Label kecil" },
        { type: "text", key: "title", label: "Judul" },
        { type: "image", key: "image", label: "Foto", hint: "Paling pas foto tim atau suasana kerja, posisi potret.", aspect: "4/5" },
        { type: "text", key: "imageAlt", label: "Keterangan foto", hint: "Untuk pembaca layar." },
        {
          type: "list",
          key: "items",
          label: "Alasan",
          item: "alasan",
          min: 0,
          max: 6,
          fields: [
            { type: "text", key: "title", label: "Judul" },
            { type: "text", key: "body", label: "Penjelasan", multiline: true },
          ],
        },
      ],
    },
    {
      id: "openings",
      title: "Daftar lowongan",
      hint: "Lowongannya sendiri dibuat di menu Karier.",
      fields: [
        { type: "text", key: "eyebrow", label: "Label kecil" },
        { type: "text", key: "title", label: "Judul" },
        { type: "text", key: "empty", label: "Teks saat belum ada lowongan", multiline: true },
      ],
    },
    {
      id: "process",
      title: "Cara kami merekrut",
      hint: "Langkah setelah seseorang melamar. Tulis apa adanya.",
      fields: [
        { type: "text", key: "eyebrow", label: "Label kecil" },
        { type: "text", key: "title", label: "Judul" },
        {
          type: "list",
          key: "steps",
          label: "Langkah",
          item: "langkah",
          min: 0,
          max: 5,
          fields: [
            { type: "text", key: "title", label: "Judul" },
            { type: "text", key: "body", label: "Penjelasan", multiline: true },
          ],
        },
        { type: "text", key: "note", label: "Catatan di bawah", multiline: true },
      ],
    },
    {
      id: "general",
      title: "Lamaran umum",
      hint: "Untuk yang ingin melamar walau belum ada posisi yang cocok.",
      fields: [
        { type: "text", key: "title", label: "Judul" },
        { type: "text", key: "body", label: "Paragraf", multiline: true },
        { type: "text", key: "cta", label: "Teks tombol" },
      ],
    },
  ],
};

export const CAREERS_DEFAULTS = {
  header: {
    eyebrow: l("Karier", "Careers"),
    titleTop: l("Tim kecil,", "A small team,"),
    titleBottom: l("kerjaan yang terasa.", "work you can feel."),
    subtitle: l(
      "Prettywell dibuat oleh tim kecil di Kediri. Setiap orang memegang hal nyata: dari formula, konten, sampai paket yang sampai di tangan pelanggan.",
      "Prettywell is made by a small team in Kediri. Everyone owns something real: from formulas and content to the parcel that reaches a customer.",
    ),
  },
  why: {
    eyebrow: l("Kerja di Prettywell", "Working at Prettywell"),
    title: l("Yang bisa kamu harapkan", "What you can expect"),
    image: "vision/lab-formulate.jpg",
    imageAlt: l("Tim Prettywell meracik formula", "The Prettywell team mixing a formula"),
    items: [
      {
        title: l("Dampaknya kelihatan", "You see the impact"),
        body: l(
          "Tim kami kecil, jadi kerjamu langsung terasa di produk, toko, dan pelanggan.",
          "We're a small team, so your work shows up directly in the products, the shop and our customers.",
        ),
      },
      {
        title: l("Belajar dari dalam", "Learn from the inside"),
        body: l(
          "Lihat langsung bagaimana brand skincare lokal dibangun, dari lab sampai gudang.",
          "See first-hand how a local skincare brand is built, from the lab to the warehouse.",
        ),
      },
      {
        title: l("Jujur soal kerjaan", "Honest about the job"),
        body: l(
          "Kami tulis apa adanya: tugasnya apa, jamnya bagaimana, dan siapa yang kami cari.",
          "We say it plainly: what the work is, what the hours are, and who we're looking for.",
        ),
      },
    ],
  },
  openings: {
    eyebrow: l("Lowongan", "Openings"),
    title: l("Posisi yang sedang dibuka", "Open positions"),
    empty: l(
      "Kamu tetap bisa kirim lamaran umum. Kami simpan dan kabari kalau ada posisi yang cocok.",
      "You can still send an open application. We'll keep it and reach out when something fits.",
    ),
  },
  process: {
    eyebrow: l("Setelah kamu melamar", "After you apply"),
    title: l("Cara kami merekrut", "How we hire"),
    steps: [
      {
        title: l("Kirim lamaran", "Apply"),
        body: l("Isi formulir dan tempel link CV-mu. Cukup sekitar lima menit.", "Fill in the form and paste a link to your CV. About five minutes."),
      },
      {
        title: l("Kami baca", "We read it"),
        body: l(
          "Setiap lamaran dibaca langsung oleh tim. Kalau cocok, kami hubungi lewat WhatsApp atau email.",
          "Every application is read by the team. If it fits, we reach out on WhatsApp or email.",
        ),
      },
      {
        title: l("Ngobrol", "We talk"),
        body: l("Kita bahas kerjaannya, ekspektasi kedua pihak, dan pertanyaanmu.", "We talk through the work, what both sides expect, and your questions."),
      },
      {
        title: l("Mulai", "You start"),
        body: l("Kalau sama-sama cocok, kami sepakati detailnya lalu kamu mulai.", "If it's a match for both of us, we agree on the details and you start."),
      },
    ],
    note: l(
      "Belum cocok sekarang? Lamaranmu tetap kami simpan untuk posisi berikutnya.",
      "Not a fit right now? We keep your application for the next opening.",
    ),
  },
  general: {
    title: l("Tidak ada posisi yang cocok?", "Don't see a fit?"),
    body: l(
      "Ceritakan siapa kamu dan apa yang bisa kamu bawa. Kami baca setiap lamaran.",
      "Tell us who you are and what you'd bring. We read every application.",
    ),
    cta: l("Kirim lamaran umum", "Send an open application"),
  },
};

export type CareersContent = typeof CAREERS_DEFAULTS;
