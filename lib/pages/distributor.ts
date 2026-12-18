import { headerFields, l, type PageSchema } from "@/lib/pages/schema";

export const DISTRIBUTOR_SCHEMA: PageSchema = {
  slug: "distributor",
  path: "/distributor",
  name: "Mitra Seller",
  description: "Program reseller: keuntungan dan ajakan mendaftar.",
  sections: [
    { id: "header", title: "Judul halaman", fields: headerFields() },
    {
      id: "benefits",
      title: "Keuntungan",
      fields: [
        {
          type: "list",
          key: "items",
          label: "Keuntungan",
          item: "keuntungan",
          min: 1,
          max: 6,
          fields: [
            { type: "text", key: "kicker", label: "Label kecil" },
            { type: "text", key: "title", label: "Judul", hint: "Contoh: Hingga 30%" },
            { type: "text", key: "body", label: "Penjelasan", multiline: true },
          ],
        },
      ],
    },
    {
      id: "apply",
      title: "Pendaftaran",
      hint: "Teks di samping formulir.",
      fields: [
        { type: "text", key: "title", label: "Judul" },
        { type: "text", key: "body", label: "Paragraf", multiline: true },
      ],
    },
  ],
};

export const DISTRIBUTOR_DEFAULTS = {
  header: {
    eyebrow: l("Mitra seller", "Become a seller"),
    titleTop: l("Jualan dari kamar kos,", "Sell from your dorm,"),
    titleBottom: l("rapi & sah.", "the right way."),
    subtitle: l(
      "Program reseller Prettywell untuk kamu yang ingin penghasilan tambahan, tanpa drama distribusi.",
      "Prettywell's reseller program is for anyone who wants extra income, with no distribution drama.",
    ),
  },
  benefits: {
    items: [
      {
        kicker: l("Margin", "Margin"),
        title: l("Hingga 30%", "Up to 30%"),
        body: l("Margin yang adil, tanpa target bulanan yang menyiksa.", "A fair margin, no painful monthly target."),
      },
      {
        kicker: l("Modal", "Capital"),
        title: l("Mulai 500rb", "From 500k IDR"),
        body: l(
          "Pembelian minimum kami rendah, jadi kamu bisa mulai dari kecil.",
          "Our minimum order is low, so you can start small.",
        ),
      },
      {
        kicker: l("Dukungan", "Support"),
        title: l("Konten + brief", "Content + brief"),
        body: l(
          "Kami sediakan asset siap pakai dan SOP penjualan yang teruji.",
          "We provide ready-to-use assets and the selling playbook our own team uses.",
        ),
      },
    ],
  },
  apply: {
    title: l("Daftar dalam 2 menit.", "Apply in 2 minutes."),
    body: l(
      "Tim kami akan menghubungi kamu dalam 2 hari kerja, dengan welcome kit, harga, dan SOP.",
      "Our team will contact you within 2 working days, with a welcome kit, prices, and SOP.",
    ),
  },
};

export type DistributorContent = typeof DISTRIBUTOR_DEFAULTS;
