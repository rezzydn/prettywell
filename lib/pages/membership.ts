import { headerFields, l, type PageSchema } from "@/lib/pages/schema";

/** In "Sudah bisa sekarang" rows: shown as the promo code chip. */
export const CODE_TOKEN = "{kode}";

export const MEMBERSHIP_SCHEMA: PageSchema = {
  slug: "membership",
  path: "/membership",
  name: "Membership",
  description: "Ajakan daftar, tingkatan member, dan cara hemat hari ini.",
  sections: [
    { id: "header", title: "Judul halaman", fields: headerFields() },
    {
      id: "waitlist",
      title: "Ajakan daftar",
      hint: "Blok plum. Tombolnya membuka halaman daftar akun (atau Akun saya kalau sudah masuk).",
      fields: [
        { type: "text", key: "eyebrow", label: "Label kecil" },
        { type: "text", key: "title", label: "Judul" },
        { type: "text", key: "body", label: "Paragraf", multiline: true },
        { type: "text", key: "cta", label: "Teks tombol" },
      ],
    },
    {
      id: "plan",
      title: "Tingkatan",
      hint: "Tampil sebagai anak tangga. Samakan angka diskon dengan Pengaturan → Membership, yang dipakai di checkout.",
      fields: [
        { type: "text", key: "eyebrow", label: "Label kecil" },
        { type: "text", key: "titleTop", label: "Judul baris 1" },
        { type: "text", key: "titleBottom", label: "Judul baris 2", hint: "Tampil miring, warna brand" },
        { type: "text", key: "note", label: "Catatan", multiline: true },
        {
          type: "list",
          key: "tiers",
          label: "Tingkatan",
          item: "tingkatan",
          min: 1,
          max: 3,
          fields: [
            { type: "text", key: "name", label: "Nama" },
            { type: "text", key: "how", label: "Cara mendapatkan" },
            { type: "text", key: "perks", label: "Keuntungan", multiline: true, hint: "Satu keuntungan per baris" },
          ],
        },
      ],
    },
    {
      id: "now",
      title: "Sudah bisa sekarang",
      fields: [
        { type: "text", key: "eyebrow", label: "Label kecil" },
        { type: "text", key: "title", label: "Judul" },
        { type: "plain", key: "promoCode", label: "Kode promo", hint: `Tampil di tempat ${CODE_TOKEN}` },
        {
          type: "list",
          key: "items",
          label: "Cara hemat",
          item: "baris",
          min: 0,
          max: 6,
          fields: [
            { type: "text", key: "title", label: "Judul" },
            { type: "text", key: "body", label: "Penjelasan", multiline: true, hint: `Tulis ${CODE_TOKEN} untuk kode promo` },
            { type: "text", key: "cta", label: "Teks tombol" },
            { type: "link", key: "href", label: "Tautan tombol" },
          ],
        },
      ],
    },
  ],
};

export const MEMBERSHIP_DEFAULTS = {
  header: {
    eyebrow: l("Membership · Gratis", "Membership · Free"),
    titleTop: l("Makin sering pakai,", "Use it more,"),
    titleBottom: l("makin banyak hemat.", "save more."),
    subtitle: l(
      "Daftar gratis, tanpa biaya tahunan. Benefit tingkatmu dihitung otomatis setiap kali checkout selama kamu masuk ke akun.",
      "Free to join, no annual fee. Your tier benefit is applied automatically at checkout whenever you're signed in.",
    ),
  },
  waitlist: {
    eyebrow: l("Gabung gratis", "Join free"),
    title: l("Jadi member hari ini.", "Become a member today."),
    body: l(
      "Buat akun dalam satu menit dan langsung jadi member Teman. Diskon pembelian pertamamu berlaku di checkout berikutnya.",
      "Create an account in a minute and start as a Teman member. Your first-order discount applies at your next checkout.",
    ),
    cta: l("Daftar gratis", "Join free"),
  },
  plan: {
    eyebrow: l("Tingkatan", "Tiers"),
    titleTop: l("Tiga anak tangga,", "Three steps,"),
    titleBottom: l("naik otomatis.", "upgraded automatically."),
    note: l(
      "Benefit tingkat dan kode promo tidak digabung: di checkout kamu otomatis dapat yang lebih hemat.",
      "Tier benefits and promo codes don't stack: at checkout you automatically get whichever saves more.",
    ),
    tiers: [
      {
        name: l("Teman", "Friend"),
        how: l("Gratis saat daftar", "Free when you sign up"),
        perks: l(
          "5% diskon di pembelian pertama",
          "5% off your first order",
        ),
      },
      {
        name: l("Loyal", "Loyal"),
        how: l("Setelah 3 transaksi", "After 3 orders"),
        perks: l(
          "10% diskon di seluruh produk\nGratis ongkir min. belanja Rp200.000",
          "10% off the whole catalog\nFree shipping over Rp200,000",
        ),
      },
      {
        name: l("Inner Circle", "Inner Circle"),
        how: l("Dipilih tim kami untuk pembeli paling aktif", "Chosen by our team from our most active customers"),
        perks: l(
          "15% diskon di seluruh produk\nGratis ongkir min. belanja Rp200.000",
          "15% off the whole catalog\nFree shipping over Rp200,000",
        ),
      },
    ],
  },
  now: {
    eyebrow: l("Sudah bisa sekarang", "Available today"),
    title: l("Hemat tanpa menunggu.", "Save without waiting."),
    promoCode: "ONGR01",
    items: [
      {
        title: l("Potongan Rp15.000", "Rp15,000 off"),
        body: l(
          `Pakai kode di keranjang atau checkout, langsung terpotong. ${CODE_TOKEN}`,
          `Use the code in your cart or at checkout. ${CODE_TOKEN}`,
        ),
        cta: l("Belanja", "Shop"),
        href: "/products",
      },
      {
        title: l("Paket hemat", "Bundles"),
        body: l("Beberapa produk dalam satu paket, harga lebih ringan.", "Several products in one set, for less."),
        cta: l("Lihat paket", "See bundles"),
        href: "/products?category=bundling",
      },
      {
        title: l("Konsultasi kulit", "Skin consultation"),
        body: l(
          "Ceritakan kondisi kulitmu di WhatsApp. Gratis, dibalas tim kami sendiri.",
          "Tell us about your skin on WhatsApp. Free, answered by our own team.",
        ),
        cta: l("Chat sekarang", "Chat now"),
        href: "https://wa.me/62811354488?text=Halo%20Prettywell%2C%20saya%20mau%20konsultasi%20soal%20kulit%20saya.",
      },
    ],
  },
};

export type MembershipContent = typeof MEMBERSHIP_DEFAULTS;
