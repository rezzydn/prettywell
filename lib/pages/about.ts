import { headerFields, l, type PageSchema } from "@/lib/pages/schema";

export const ABOUT_SCHEMA: PageSchema = {
  slug: "about",
  path: "/about",
  name: "Cerita Kami",
  description: "Perjalanan brand, kutipan founder, dan nilai-nilai.",
  sections: [
    { id: "header", title: "Judul halaman", fields: headerFields() },
    {
      id: "showcase",
      title: "Foto rangkaian produk",
      hint: "Gambar lebar di bawah judul.",
      fields: [
        { type: "image", key: "image", label: "Gambar", aspect: "aspect-[16/9]", hint: "PNG transparan paling bagus." },
        { type: "text", key: "alt", label: "Deskripsi gambar", hint: "Untuk pembaca layar" },
      ],
    },
    {
      id: "story",
      title: "Perjalanan",
      fields: [
        { type: "text", key: "eyebrow", label: "Label kecil" },
        { type: "text", key: "title", label: "Judul" },
        {
          type: "list",
          key: "timeline",
          label: "Linimasa",
          item: "momen",
          min: 1,
          max: 8,
          fields: [
            { type: "text", key: "when", label: "Waktu", hint: "Contoh: Juni 2020" },
            { type: "text", key: "title", label: "Judul" },
            { type: "text", key: "body", label: "Cerita", multiline: true },
          ],
        },
      ],
    },
    {
      id: "quote",
      title: "Kutipan founder",
      fields: [
        { type: "text", key: "quote", label: "Kutipan", multiline: true },
        { type: "plain", key: "name", label: "Nama" },
        { type: "text", key: "role", label: "Jabatan" },
        { type: "plain", key: "initials", label: "Inisial", hint: "Tampil di lingkaran, 1 sampai 3 huruf" },
      ],
    },
    {
      id: "values",
      title: "Nilai",
      fields: [
        { type: "text", key: "eyebrow", label: "Label kecil" },
        { type: "text", key: "title", label: "Judul" },
        {
          type: "list",
          key: "items",
          label: "Daftar nilai",
          item: "nilai",
          min: 1,
          max: 6,
          fields: [
            { type: "text", key: "title", label: "Nilai" },
            { type: "text", key: "body", label: "Penjelasan", multiline: true },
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

export const ABOUT_DEFAULTS = {
  header: {
    eyebrow: l("Tentang Kami", "About Us"),
    titleTop: l("Skincare yang", "Skincare that"),
    titleBottom: l("mendengarkan.", "actually listens."),
    subtitle: l(
      "Brand lokal yang lahir dari kamar kos pelajar, dengan satu keyakinan: skincare efektif tidak harus mahal.",
      "A local brand born in a student dorm room, with one belief: effective skincare should not be expensive.",
    ),
  },
  showcase: {
    image: "hero/prettywell-showcase.webp",
    alt: l("Rangkaian produk Prettywell", "The Prettywell range"),
  },
  story: {
    eyebrow: l("Perjalanan kami", "Our journey"),
    title: l("Dari kamar kos ke rak skincare kamu.", "From a dorm room to your shelf."),
    timeline: [
      {
        when: l("Juni 2020", "June 2020"),
        title: l("Dimulai di kamar kos.", "Started in a dorm room."),
        body: l(
          "Intan Kurnia Isabela mendirikan Prettywell dari kamar kos minimalis di dekat kampus, dengan modal yang sangat terbatas. Idenya sederhana: skincare yang efektif sekaligus murah, untuk anak SMA dan mahasiswa.",
          "Intan Kurnia Isabela founded Prettywell in a small dorm room near her campus, with very limited capital. The idea was simple: skincare that is effective and affordable, for high school and university students.",
        ),
      },
      {
        when: l("2020 sampai 2022", "2020 to 2022"),
        title: l("Skincare kantong pelajar.", "Priced for students."),
        body: l(
          "Saat itu sedikit sekali brand lokal yang benar-benar pas di kantong pelajar. Tagline “skincare untuk pelajar, skincare kantong pelajar” lahir di sini, dan Prettywell tumbuh bersama lebih dari 1.000 pejuang jerawat di Indonesia.",
          "Back then very few local brands were genuinely priced for student wallets. The tagline “skincare for students, priced for students” was born here, and Prettywell grew with more than 1,000 acne fighters across Indonesia.",
        ),
      },
      {
        when: l("Hari ini", "Today"),
        title: l("Masih mendengarkan.", "Still listening."),
        body: l(
          "Kami tetap berpegang pada formula yang efektif, konsultasi yang menyenangkan, dan setiap masukan pelanggan. Formulanya berkembang, janjinya sama.",
          "We stay committed to effective formulas, a friendly consultation experience, and every piece of customer feedback. The formulas evolve; the promise stays.",
        ),
      },
    ],
  },
  quote: {
    quote: l(
      "The ability to be a good listener makes you a good seller.",
      "The ability to be a good listener makes you a good seller.",
    ),
    name: "Intan Kurnia Isabela",
    role: l("Founder Prettywell", "Founder, Prettywell"),
    initials: "IK",
  },
  values: {
    eyebrow: l("Nilai kami", "Our values"),
    title: l("Tiga hal yang tidak kami tawar.", "Three things we never compromise."),
    items: [
      {
        title: l("Efektif lebih dulu.", "Effective first."),
        body: l(
          "Setiap produk harus bekerja. Kami memilih bahan aktif yang sudah teruji dan menahan diri dari bahan yang hanya cantik di label.",
          "Every product has to work. We choose actives with real evidence and skip ingredients that only look good on the label.",
        ),
      },
      {
        title: l("Mengikuti kulitmu.", "Tuned to your skin."),
        body: l(
          "Formulasi kami perbarui berdasarkan kondisi kulit pelanggan yang nyata, bukan tren marketing yang silih berganti.",
          "We update formulas based on real customer skin conditions, not whichever marketing trend is loudest this season.",
        ),
      },
      {
        title: l("Untuk yang ingin tahu.", "For the curious."),
        body: l(
          "Dulu untuk pelajar. Sekarang untuk siapa pun yang ingin paham isi botolnya, bukan sekadar memakainya.",
          "We started out for students. Today it is for anyone who wants to understand what is inside the bottle, not just use it.",
        ),
      },
    ],
  },
  close: {
    titleTop: l("Formula jujur,", "Honest formulas,"),
    titleBottom: l("harga masuk akal.", "sensible prices."),
    body: l(
      "Komposisi lengkap ada di setiap halaman produk. Bingung mulai dari mana? Ceritakan kondisi kulitmu, tim kami yang balas.",
      "Full ingredient lists are on every product page. Not sure where to start? Tell us about your skin; our own team replies.",
    ),
    primaryLabel: l("Jelajahi produk", "Explore products"),
    primaryHref: "/products",
    secondaryLabel: l("Tanya di WhatsApp", "Ask on WhatsApp"),
    secondaryHref: "https://wa.me/62811354488",
  },
};

export type AboutContent = typeof ABOUT_DEFAULTS;
