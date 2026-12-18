import { headerFields, l, type PageSchema } from "@/lib/pages/schema";

export const CONTACT_SCHEMA: PageSchema = {
  slug: "contact",
  path: "/contact",
  name: "Kontak",
  description: "WhatsApp, email, teks studio, dan formulir pesan.",
  sections: [
    { id: "header", title: "Judul halaman", fields: headerFields() },
    {
      id: "whatsapp",
      title: "WhatsApp",
      hint: "Status online/offline dihitung dari jam Senin sampai Sabtu, 09.00 sampai 16.00 WIB.",
      fields: [
        { type: "text", key: "eyebrow", label: "Label kecil" },
        { type: "text", key: "title", label: "Judul" },
        { type: "text", key: "body", label: "Paragraf", multiline: true },
        { type: "text", key: "cta", label: "Teks tombol" },
        { type: "text", key: "hours", label: "Jam kerja" },
      ],
    },
    {
      id: "channels",
      title: "Email",
      hint: "Email umum dan nomor WhatsApp diubah di Pengaturan → Kontak toko, supaya sama di semua halaman.",
      fields: [
        { type: "text", key: "emailNote", label: "Keterangan email umum" },
        { type: "plain", key: "returnEmail", label: "Email pengembalian", hint: "Dipakai juga untuk topik Pengembalian di formulir" },
        { type: "text", key: "returnNote", label: "Keterangan email pengembalian" },
      ],
    },
    {
      id: "studio",
      title: "Studio",
      hint: "Nama, alamat, dan peta studio diubah di Pengaturan → Lokasi studio.",
      fields: [
        { type: "text", key: "eyebrow", label: "Label kecil" },
        { type: "text", key: "body", label: "Paragraf", multiline: true },
      ],
    },
    {
      id: "form",
      title: "Tulis pesan",
      fields: [
        { type: "text", key: "eyebrow", label: "Label kecil" },
        { type: "text", key: "title", label: "Judul" },
        { type: "text", key: "body", label: "Paragraf", multiline: true },
      ],
    },
    {
      id: "shops",
      title: "Marketplace",
      hint: "Tautan toko diambil dari Beranda → Marketplace.",
      fields: [
        { type: "text", key: "eyebrow", label: "Label kecil" },
        { type: "text", key: "title", label: "Judul" },
      ],
    },
  ],
};

export const CONTACT_DEFAULTS = {
  header: {
    eyebrow: l("Kontak", "Contact"),
    titleTop: l("Ada pertanyaan?", "Got a question?"),
    titleBottom: l("Kami yang balas.", "We reply ourselves."),
    subtitle: l(
      "Bukan bot. Tim kami sendiri yang membaca dan membalas, dari studio kami di Kediri.",
      "No bots. Our own team reads and answers every message, from our studio in Kediri.",
    ),
  },
  whatsapp: {
    eyebrow: l("Paling cepat", "Fastest"),
    title: l("Chat di WhatsApp", "Chat on WhatsApp"),
    body: l(
      "Konsultasi kulit, cek pesanan, atau tanya produk. Ceritakan kondisi kulitmu, kami bantu pilihkan.",
      "Skin consultations, order checks, product questions. Tell us about your skin and we will help you choose.",
    ),
    cta: l("Mulai chat", "Start a chat"),
    hours: l("Senin sampai Sabtu, 09.00 sampai 16.00 WIB", "Monday to Saturday, 9am to 4pm Jakarta time"),
  },
  channels: {
    email: "halo@prettywell.shop",
    emailNote: l("Pertanyaan umum dan kerja sama", "General questions and partnerships"),
    returnEmail: "return@prettywell.shop",
    returnNote: l("Sertakan nomor pesanan dan foto produk", "Include your order number and a photo"),
  },
  studio: {
    eyebrow: l("Studio", "Studio"),
    body: l(
      "Studio dan workshop formulasi kami. Mau konsultasi langsung? Buat janji temu lewat WhatsApp dulu, ya.",
      "Our studio and formulation workshop. Want to consult in person? Book ahead on WhatsApp first.",
    ),
  },
  form: {
    eyebrow: l("Tulis pesan", "Write to us"),
    title: l("Ceritakan dulu, kirim lewat mana saja.", "Tell us first, send it your way."),
    body: l(
      "Isi di sini, lalu pilih WhatsApp atau email. Pesannya kami siapkan, kamu tinggal tekan kirim di aplikasinya.",
      "Fill this in, then pick WhatsApp or email. We prepare the message; you just press send in the app.",
    ),
  },
  shops: {
    eyebrow: l("Marketplace resmi", "Official marketplaces"),
    title: l("Lebih nyaman belanja di marketplace?", "Prefer shopping on a marketplace?"),
  },
};

export type ContactContent = typeof CONTACT_DEFAULTS;

/** A plain email address, or null. */
export const safeEmail = (v: string) => (/^[^\s@<>"]+@[^\s@<>"]+\.[a-z]{2,}$/i.test(v) ? v : null);
