import { stores } from "@/lib/data";
import { headerFields, l, type PageSchema } from "@/lib/pages/schema";

/** Replaced with the number of stores listed. */
export const COUNT_TOKEN = "{jumlah}";

export const STORES_SCHEMA: PageSchema = {
  slug: "stores",
  path: "/stores",
  name: "Temukan Kami",
  description: "Toko partner offline, alamat, foto, dan petunjuk arah.",
  sections: [
    { id: "header", title: "Judul halaman", fields: headerFields(`Tulis ${COUNT_TOKEN} untuk jumlah toko`) },
    {
      id: "list",
      title: "Daftar toko",
      hint: "Urutan di sini sama dengan urutan di halaman.",
      fields: [
        {
          type: "list",
          key: "stores",
          label: "Toko",
          item: "toko",
          min: 0,
          max: 30,
          fields: [
            { type: "plain", key: "name", label: "Nama toko" },
            { type: "plain", key: "area", label: "Wilayah", hint: "Label di foto, contoh: Kota Kediri" },
            { type: "plain", key: "address", label: "Alamat", multiline: true },
            { type: "text", key: "landmark", label: "Patokan", hint: "Contoh: Depan Plaza Telkom" },
            {
              type: "link",
              key: "mapsUrl",
              label: "Link Google Maps",
              optional: true,
              hint: "Kosongkan untuk mencari nama dan alamat di Google Maps",
            },
            { type: "image", key: "image", label: "Foto toko", aspect: "aspect-[4/3]" },
          ],
        },
        { type: "text", key: "stockNote", label: "Catatan stok", multiline: true },
      ],
    },
    {
      id: "close",
      title: "Penutup",
      hint: "Untuk pengunjung yang belum punya toko di kotanya.",
      fields: [
        { type: "text", key: "eyebrow", label: "Label kecil" },
        { type: "text", key: "titleTop", label: "Judul baris 1" },
        { type: "text", key: "titleBottom", label: "Judul baris 2", hint: "Tampil miring, warna brand" },
        { type: "text", key: "promoNote", label: "Teks promo" },
        { type: "plain", key: "promoCode", label: "Kode promo", hint: "Kosongkan untuk menyembunyikan" },
        { type: "text", key: "primaryLabel", label: "Tombol utama" },
        { type: "link", key: "primaryHref", label: "Tautan tombol utama" },
        { type: "text", key: "suggestLabel", label: "Tombol usul kota", hint: "Membuka WhatsApp" },
      ],
    },
  ],
};

/** "Jl. …, Jawa Timur 64293. Depan Lapangan …" → street and landmark. */
function splitAddress(address: string) {
  const m = address.match(/^(.*?\b\d{5})\.\s*(.+?)\.?$/);
  return m ? { street: m[1], landmark: m[2] } : { street: address.replace(/\.$/, ""), landmark: "" };
}

export const STORES_DEFAULTS = {
  header: {
    eyebrow: l("Toko offline", "Offline stores"),
    titleTop: l("Coba dulu,", "Try it first,"),
    titleBottom: l("langsung di toko.", "right in store."),
    subtitle: l(
      `Prettywell tersedia di ${COUNT_TOKEN} toko partner di Jawa Timur. Datang, cium teksturnya, baru pilih.`,
      `Prettywell is stocked at ${COUNT_TOKEN} partner stores in East Java. Come by, feel the textures, then choose.`,
    ),
  },
  list: {
    stores: stores.map((s) => {
      const { street, landmark } = splitAddress(s.address);
      const area = s.address.match(/\b(Kabupaten|Kota)\s+[A-Z][a-z]+/)?.[0]?.replace("Kabupaten", "Kab.") ?? s.city;
      return { name: s.name, area, address: street, landmark: l(landmark, landmark), mapsUrl: "", image: s.image };
    }),
    stockNote: l(
      "Stok di toko bisa berbeda. Tanya tim kami dulu sebelum berangkat, kami bantu cek.",
      "Stock varies by store. Ask our team before you head out; we'll check for you.",
    ),
  },
  close: {
    eyebrow: l("Belum ada di kota kamu?", "Not in your city yet?"),
    titleTop: l("Kami kirim ke", "We ship to"),
    titleBottom: l("seluruh Indonesia.", "all of Indonesia."),
    promoNote: l("Potongan Rp15.000 dengan kode", "Rp15,000 off with code"),
    promoCode: "ONGR01",
    primaryLabel: l("Belanja online", "Shop online"),
    primaryHref: "/products",
    suggestLabel: l("Usulkan kotamu", "Suggest your city"),
  },
};

export type StoresContent = typeof STORES_DEFAULTS;
export type StoreEntry = StoresContent["list"]["stores"][number];
