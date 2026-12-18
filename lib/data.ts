// Shared domain types. The catalog (categories, concerns, products, banners) lives in
// Postgres; read it through lib/catalog.ts. Seed data is in prisma/seed-data.ts.

export type LocaleCopy = { id: string; en: string };

export type Category = {
  slug: string;
  name: LocaleCopy;
  tagline: LocaleCopy;
  cover: string;
};

/** `icon` is a key from lib/concern-icons.ts, resolved to a lucide icon at render time. */
export type Concern = {
  slug: string;
  name: LocaleCopy;
  short: LocaleCopy;
  icon: string;
};

export type ProductVariant = {
  id: string;
  name: string;
  /** Resolved image URL, if the shade has its own photo. */
  image?: string;
  /** Overrides the product price when set. */
  price?: number;
  comparePrice?: number;
  /** Units on hand; null = not tracked. */
  stock: number | null;
};

export type Product = {
  id: string;
  slug: string;
  name: string;
  category: string;
  concerns: string[];
  price: number;
  comparePrice?: number;
  size: string;
  rating: number;
  reviewCount: number;
  badge?: "new" | "best" | "limited";
  bundle?: boolean;
  shortDesc: { id: string; en: string };
  description: { id: string; en: string };
  ingredients: string;
  howto: { id: string; en: string };
  images: string[];
  /** Units on hand; null = not tracked (always sellable). */
  stock: number | null;
  isPublished: boolean;
  /** Label for the variant picker, e.g. "Warna" / "Shade". */
  optionName: { id: string; en: string };
  /** Active variants in display order; empty when the product has none. */
  variants: ProductVariant[];
};

// ----- Banners ----------------------------------------------------------------------
export type Banner = {
  id: string;
  eyebrow: { id: string; en: string };
  title: { id: string; en: string };
  body: { id: string; en: string };
  image: string;
  cta: { id: string; en: string };
  ctaHref: string;
};

// ----- Marketplaces (mirrors PHP header social/marketplace links) -------------------
export const marketplaces = [
  { name: "Shopee", href: "https://shopee.co.id/prettywell.co" },
  { name: "Tokopedia", href: "https://www.tokopedia.com/prettywellofficial" },
  { name: "TikTok Shop", href: "https://www.tiktok.com/@prettywell.co" },
  { name: "Lazada", href: "https://www.lazada.co.id/shop/prettywell" },
  { name: "Blibli", href: "#" },
  { name: "Sociolla", href: "#" },
];

// ----- Stores (from SQL `store`) ----------------------------------------------------
export type Store = {
  name: string;
  city: string;
  region: string;
  address: string;
  phone: string;
  image: string;
};

export const stores: Store[] = [
  {
    name: "Leora Cabang Pare",
    city: "Kediri",
    region: "Jawa Timur",
    address:
      "Jl. Panglima Sudirman, Tulungrejo, Kec. Pare, Kabupaten Kediri, Jawa Timur 64293. Depan Lapangan Canda Bhirawa.",
    phone: "0811 354 488",
    image: "stores/leora-pare.jpeg",
  },
  {
    name: "Leora Cabang Kediri",
    city: "Kediri",
    region: "Jawa Timur",
    address:
      "Jl. Hayam Wuruk No. 8, Dandangan, Kec. Kota, Kota Kediri, Jawa Timur 64129. Depan Plaza Telkom.",
    phone: "0811 354 488",
    image: "stores/leora-kediri.jpg",
  },
];
