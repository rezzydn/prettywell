import type { LucideIcon } from "lucide-react";
import { Droplets, Sparkles, Sun, Wind, Flower2 } from "lucide-react";

export type Category = {
  slug: string;
  name: { id: string; en: string };
  tagline: { id: string; en: string };
  cover: string;
};

export type Concern = {
  slug: string;
  name: { id: string; en: string };
  short: { id: string; en: string };
  icon: LucideIcon;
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
};

const img = (file: string) => `/images/products/${file}`;

// ----- Categories (from SQL `product_category` + `products.category`) ---------------
export const categories: Category[] = [
  {
    slug: "moisturizer",
    name: { id: "Moisturizer", en: "Moisturizer" },
    tagline: {
      id: "Pelembap dengan triple hyaluronic acid dan ceramide untuk kulit muda Indonesia.",
      en: "Moisturizer with triple hyaluronic acid and ceramide, for young Indonesian skin.",
    },
    cover: img("ceramon.jpeg"),
  },
  {
    slug: "toner",
    name: { id: "Toner", en: "Toner" },
    tagline: {
      id: "Eksfoliasi lembut tanpa merusak skin barrier.",
      en: "Gentle exfoliation without disrupting your barrier.",
    },
    cover: img("feelalive.jpeg"),
  },
  {
    slug: "face-oil",
    name: { id: "Face Oil", en: "Face Oil" },
    tagline: {
      id: "Lima minyak alami yang memudarkan bekas jerawat dan menutrisi kulit.",
      en: "Five plant oils that fade acne marks and nourish skin.",
    },
    cover: img("resetrestart.jpeg"),
  },
  {
    slug: "clay-mask",
    name: { id: "Clay Mask", en: "Clay Mask" },
    tagline: {
      id: "Masker bentonite untuk merawat jerawat dan mencerahkan wajah.",
      en: "Bentonite clay masks for breakouts and brightening.",
    },
    cover: img("confi.jpeg"),
  },
  {
    slug: "bundling",
    name: { id: "Bundling", en: "Bundles" },
    tagline: {
      id: "Paket lengkap dengan harga lebih hemat.",
      en: "Complete sets at a friendlier price.",
    },
    cover: img("bundling1.jpeg"),
  },
];

// ----- Concerns (from SQL `slug`) ---------------------------------------------------
export const concerns: Concern[] = [
  {
    slug: "acne",
    name: { id: "Jerawat", en: "Acne" },
    short: {
      id: "Tenangkan dan rawat kulit berjerawat",
      en: "Calm and care for acne-prone skin",
    },
    icon: Sparkles,
  },
  {
    slug: "dryness",
    name: { id: "Kekeringan", en: "Dryness" },
    short: { id: "Hidrasi mendalam dan plumping", en: "Deep hydration and plumping" },
    icon: Droplets,
  },
  {
    slug: "sensitive-skin",
    name: { id: "Kulit sensitif", en: "Sensitive Skin" },
    short: { id: "Formulasi minimal yang lembut", en: "Minimal, gentle formulas" },
    icon: Flower2,
  },
  {
    slug: "dark-spot",
    name: { id: "Bekas jerawat", en: "Dark Spot" },
    short: {
      id: "Memudarkan hyperpigmentasi dan dark spot",
      en: "Fade hyperpigmentation and dark spots",
    },
    icon: Sun,
  },
  {
    slug: "dry",
    name: { id: "Kulit kering", en: "Dry" },
    short: { id: "Kunci kelembapan kulit seharian", en: "Lock in moisture all day" },
    icon: Wind,
  },
];

// ----- Products (from SQL `products`) -----------------------------------------------
const make = (
  id: string,
  slug: string,
  name: string,
  category: string,
  concernsList: string[],
  price: number,
  size: string,
  imgs: string[],
  shortDesc: { id: string; en: string },
  description: { id: string; en: string },
  ingredients: string,
  howto: { id: string; en: string },
  extras: Partial<Product> = {},
): Product => ({
  id,
  slug,
  name,
  category,
  concerns: concernsList,
  price,
  size,
  rating: extras.rating ?? 4.8,
  reviewCount: extras.reviewCount ?? 64,
  shortDesc,
  description,
  ingredients,
  howto,
  images: imgs.map(img),
  badge: extras.badge,
  bundle: extras.bundle,
  comparePrice: extras.comparePrice,
});

export const products: Product[] = [
  make(
    "p02",
    "ceramon-50ml",
    "CeraMON Barrier Moistfull Gel 50mL",
    "moisturizer",
    ["dryness", "sensitive-skin", "dry"],
    59000,
    "50 mL",
    ["ceramon.jpeg", "ceramon2.jpeg", "ceramon3.jpeg", "ceramon4.jpeg"],
    {
      id: "Pelembap full-size dengan triple hyaluronic acid, ceramide, dan DNA salmon untuk skin barrier yang sehat.",
      en: "Full-size moisturizer with triple hyaluronic acid, ceramide, and salmon DNA for a healthy skin barrier.",
    },
    {
      id: "Moisturizer yang diformulasikan dengan tiga jenis hyaluronic acid dan polyglutamic acid untuk hidrasi maksimal. Dikombinasikan dengan ceramide dan DNA salmon yang terbukti secara ilmiah memperkuat skin barrier dan meningkatkan elastisitas kulit. Cocok untuk semua jenis kulit.",
      en: "A moisturizer formulated with three types of hyaluronic acid and polyglutamic acid for maximum hydration. Combined with ceramide and salmon DNA, scientifically proven to strengthen the skin barrier and improve elasticity. For all skin types.",
    },
    "Aqua, Glycerin, Niacinamide, Sodium Hyaluronate, Hydrolyzed Hyaluronic Acid, Hyaluronic Acid, Polyglutamic Acid, Ceramide NP, Salmon DNA, Centella Asiatica Extract, Algae Extract, Mugwort Extract, Panthenol, Squalane, Allantoin, Phenoxyethanol.",
    {
      id: "Pagi dan malam, setelah toner. Ambil seukuran kacang polong, ratakan ke wajah dan leher, tepuk lembut.",
      en: "Morning and night, after toner. Take a pea-sized amount, smooth over face and neck, pat gently.",
    },
    { rating: 4.9, reviewCount: 612, badge: "best" },
  ),

  make(
    "p03",
    "ceramon-10ml",
    "CeraMON Barrier Moistfull Gel 10mL",
    "moisturizer",
    ["dryness", "sensitive-skin"],
    37000,
    "10 mL",
    ["ceramon10ml.jpeg", "ceramon10ml2.jpeg"],
    {
      id: "Versi mini CeraMON untuk dicoba pertama kali atau dibawa traveling.",
      en: "Mini CeraMON, perfect to try first or take with you traveling.",
    },
    {
      id: "Versi travel-size dari CeraMON Barrier Moistfull Gel kami. Diformulasikan dengan tiga jenis hyaluronic acid dan polyglutamic acid untuk hidrasi maksimal, plus ceramide dan DNA salmon untuk memperkuat skin barrier.",
      en: "The travel-size of our CeraMON Barrier Moistfull Gel. Formulated with three types of hyaluronic acid and polyglutamic acid for maximum hydration, plus ceramide and salmon DNA to strengthen the skin barrier.",
    },
    "Aqua, Glycerin, Niacinamide, Sodium Hyaluronate, Hydrolyzed Hyaluronic Acid, Hyaluronic Acid, Polyglutamic Acid, Ceramide NP, Salmon DNA, Centella Asiatica Extract, Allantoin, Phenoxyethanol.",
    {
      id: "Pagi dan malam, setelah toner. Tepuk lembut sampai meresap.",
      en: "Morning and night, after toner. Pat gently until absorbed.",
    },
    { rating: 4.8, reviewCount: 412, badge: "best" },
  ),

  make(
    "p04",
    "exfoliating-toner-feelalive",
    "2% PHA + BHA Gentle Exfoliating Toner 100mL",
    "toner",
    ["acne", "dark-spot", "dryness"],
    59000,
    "100 mL",
    ["feelalive.jpeg", "feelalive2.jpeg", "feelalive3.jpeg"],
    {
      id: "Eksfoliasi lembut yang membersihkan komedo tanpa merusak skin barrier.",
      en: "Gentle exfoliation that clears clogged pores without disrupting your barrier.",
    },
    {
      id: "Didesain untuk mengangkat sel kulit mati, membersihkan komedo dari pori pori yang tersumbat, merawat kulit berjerawat, mencerahkan wajah, menghaluskan tekstur kulit. Exfoliating without disrupting your barrier.",
      en: "Designed to lift dead skin cells, clear clogged pores, care for acne-prone skin, brighten the complexion, and smooth skin texture. Exfoliating without disrupting your barrier.",
    },
    "Aqua, Polyhydroxy Acid (PHA), Salicylic Acid (BHA), Niacinamide, Centella Asiatica Extract, Allantoin, Glycerin, Sodium Hyaluronate, Phenoxyethanol.",
    {
      id: "Malam, 2 sampai 3 kali seminggu. Tuang ke kapas, sapukan ke wajah hindari area mata.",
      en: "At night, 2 to 3 times a week. Pour onto a cotton pad, sweep across face avoiding the eye area.",
    },
    { rating: 4.7, reviewCount: 348 },
  ),

  make(
    "p05",
    "reset-restart-oil-serum",
    "Reset & Restart Versatile Oil Serum",
    "face-oil",
    ["acne", "dark-spot", "dry"],
    41500,
    "20 mL",
    ["resetrestart.jpeg", "resetrestart2.jpeg"],
    {
      id: "Lima minyak nabati yang memudarkan bekas jerawat dan menutrisi kulit.",
      en: "Five plant oils that fade acne marks and nourish your skin.",
    },
    {
      id: "Serum minyak yang serbaguna, diformulasikan dengan lima minyak alami pilihan untuk merawat kulit berjerawat, memudarkan bekas hitam, dan meremajakan kulit. Cocok untuk pemakaian malam hari.",
      en: "A versatile oil serum, formulated with five select natural oils to care for acne-prone skin, fade dark marks, and rejuvenate skin. Best used at night.",
    },
    "Tamanu Oil, Sea Buckthorn Oil, Grapeseed Oil, Sunflower Seed Oil, Carrot Seed Oil, Tocopherol (Vitamin E).",
    {
      id: "Malam, sebagai langkah terakhir. Teteskan 3 sampai 4 tetes ke telapak tangan, hangatkan, tepuk ke seluruh wajah.",
      en: "At night, as the final step. Drop 3 to 4 drops onto palms, warm, pat onto the whole face.",
    },
    { rating: 4.8, reviewCount: 196, comparePrice: 49000 },
  ),

  make(
    "p06",
    "confident-clay-mask",
    "Prettywell Confident Clay Mask",
    "clay-mask",
    ["acne"],
    18000,
    "8 g",
    ["confi.jpeg", "confi2.jpeg"],
    {
      id: "Masker tanah liat untuk meredakan jerawat dan mengontrol minyak.",
      en: "A clay mask to calm breakouts and control oil.",
    },
    {
      id: "Confident dirancang khusus untuk meredakan bruntusan atau jerawat dalam kondisi sedang sampai berat. Mengontrol produksi minyak berlebih dengan drying agent yang lembut, sekaligus berfungsi sebagai gentle exfoliator karena teksturnya yang super halus.",
      en: "Confident is designed for moderate to heavy breakouts. It controls excess oil with a gentle drying agent and works as a gentle exfoliator thanks to its ultra-fine texture.",
    },
    "Bentonite Clay, Camellia Sinensis (Matcha) Leaf Extract, Kaolin, Allantoin, Niacinamide.",
    {
      id: "1 sampai 2 kali seminggu. Campur dengan air, oleskan tipis, diamkan 10 menit, bilas.",
      en: "1 to 2 times a week. Mix with water, apply a thin layer, leave for 10 minutes, rinse.",
    },
    { rating: 4.7, reviewCount: 248 },
  ),

  make(
    "p07",
    "fancy-clay-mask",
    "Prettywell Fancy Clay Mask",
    "clay-mask",
    ["dark-spot"],
    18000,
    "8 g",
    ["fancy.jpeg", "fancy2.jpeg", "fancy3.jpeg"],
    {
      id: "Masker tanah liat dengan antioksidan untuk memudarkan bekas jerawat.",
      en: "A clay mask with antioxidants to fade acne marks.",
    },
    {
      id: "Fancy memudarkan bekas jerawat, mencerahkan wajah, mengurangi hyperpigmentasi, dan memberi efek lembut pada kulit. Cocok untuk semua jenis kulit, terutama kulit kusam.",
      en: "Fancy fades acne marks, brightens the complexion, reduces hyperpigmentation, and leaves skin feeling soft. For all skin types, especially dull skin.",
    },
    "Kaolin, Vitamin C, Niacinamide, Liquorice Extract, Tocopherol, Allantoin.",
    {
      id: "1 sampai 2 kali seminggu. Campur dengan air, oleskan tipis, diamkan 10 menit, bilas.",
      en: "1 to 2 times a week. Mix with water, apply a thin layer, leave for 10 minutes, rinse.",
    },
    { rating: 4.8, reviewCount: 187 },
  ),

  make(
    "p08",
    "rare-clay-mask",
    "Prettywell Rare Clay Mask",
    "clay-mask",
    ["acne", "dark-spot", "sensitive-skin"],
    18000,
    "8 g",
    ["rare.jpeg", "rare2.jpeg", "rare3.jpeg", "rare4.jpeg"],
    {
      id: "All-in-one clay mask dengan 6 ingredient pilihan, lembut di skin barrier.",
      en: "An all-in-one clay mask with six select ingredients, gentle on the skin barrier.",
    },
    {
      id: "Rare adalah clay mask yang diformulasikan dengan enam optimum ingredients tanpa merusak skin barrier. Didesain khusus untuk mengeksfoliasi sel kulit mati, mencerahkan kulit, dan meredakan jerawat secara optimal.",
      en: "Rare is a clay mask formulated with six optimum ingredients without disrupting the skin barrier. Designed to exfoliate dead skin cells, brighten the skin, and calm acne in one step.",
    },
    "Kaolin, Bentonite Clay, Niacinamide, Vitamin C, Centella Asiatica Extract, Tocopherol, Allantoin.",
    {
      id: "1 kali seminggu. Campur dengan air, oleskan tipis, diamkan 10 menit, bilas dengan air hangat.",
      en: "Once a week. Mix with water, apply a thin layer, leave for 10 minutes, rinse with warm water.",
    },
    { rating: 4.9, reviewCount: 98, badge: "limited" },
  ),

  make(
    "p09",
    "bundle-ceramon-toner",
    "Bundle CeraMON + Exfoliating Toner",
    "bundling",
    ["dryness", "acne", "dark-spot"],
    111320,
    "2 produk",
    ["bundling1.jpeg", "ceramon3.jpeg", "feelalive2.jpeg"],
    {
      id: "Pelembap dan toner eksfoliasi, bundling lebih hemat.",
      en: "Moisturizer and exfoliating toner, bundled for less.",
    },
    {
      id: "CeraMON Barrier Moistfull Gel adalah pelembap wajah ringan yang memperbaiki dan memperkuat fungsi skin barrier, menenangkan kulit teriritasi, serta memberikan kelembapan ekstra. Dipasangkan dengan Feel Alive Gentle Exfoliating Toner untuk mengangkat sel kulit mati, mencerahkan wajah, dan membantu meregenerasi kulit secara maksimal.",
      en: "CeraMON Barrier Moistfull Gel is a lightweight moisturizer that repairs and strengthens the skin barrier, calms irritated skin, and adds extra hydration. Paired with Feel Alive Gentle Exfoliating Toner to lift dead skin cells, brighten the complexion, and help skin regenerate.",
    },
    "Lihat halaman produk masing-masing.",
    {
      id: "Toner di malam hari, 2 sampai 3 kali seminggu. CeraMON pagi dan malam.",
      en: "Toner at night, 2 to 3 times a week. CeraMON morning and night.",
    },
    { rating: 4.9, reviewCount: 86, comparePrice: 118000, bundle: true },
  ),

  make(
    "p10",
    "glowing-set",
    "Glowing Set (CeraMON 50mL + Reset & Restart Oil)",
    "bundling",
    ["dryness", "dark-spot", "dry"],
    95220,
    "2 produk",
    ["bundling2.jpeg", "ceramon4.jpeg", "resetrestart2.jpeg"],
    {
      id: "Hidrasi dalam plus serum minyak untuk kulit yang lebih bercahaya.",
      en: "Deep hydration plus oil serum for a brighter glow.",
    },
    {
      id: "Set untuk kamu yang ingin kulit tampak lebih cerah dan kenyal. CeraMON merawat skin barrier, sementara Reset & Restart Oil Serum menutrisi sekaligus memudarkan bekas jerawat di malam hari.",
      en: "A set for those who want skin to look brighter and bouncier. CeraMON cares for the barrier while Reset & Restart Oil Serum nourishes and fades dark marks at night.",
    },
    "Lihat halaman produk masing-masing.",
    {
      id: "CeraMON pagi dan malam. Reset & Restart Oil di malam hari sebagai langkah terakhir.",
      en: "CeraMON morning and night. Reset & Restart Oil at night as the final step.",
    },
    { rating: 4.8, reviewCount: 64, comparePrice: 100500, bundle: true },
  ),

  make(
    "p11",
    "bundle-ceramon-confident",
    "Bundle CeraMON 50mL + 2 Confident Clay Mask",
    "bundling",
    ["acne", "dryness"],
    90160,
    "3 produk",
    ["bundling3.jpeg", "ceramon3.jpeg", "confi2.jpeg"],
    {
      id: "Bundle untuk kulit acne-prone, hidrasi plus rawatan jerawat.",
      en: "Bundle for acne-prone skin, hydration plus breakout care.",
    },
    {
      id: "Confident clay mask meredakan bruntusan dan jerawat sedang sampai berat, sekaligus mengontrol minyak. Dipasangkan dengan CeraMON yang menjaga hidrasi dan menguatkan skin barrier.",
      en: "Confident clay mask calms moderate to heavy breakouts and controls oil, paired with CeraMON to lock in hydration and strengthen the skin barrier.",
    },
    "Lihat halaman produk masing-masing.",
    {
      id: "Confident 1 sampai 2 kali seminggu. CeraMON pagi dan malam.",
      en: "Confident 1 to 2 times a week. CeraMON morning and night.",
    },
    { rating: 4.7, reviewCount: 52, comparePrice: 95000, bundle: true },
  ),

  make(
    "p12",
    "bundle-2-ceramon-50ml",
    "Bundle 2 CeraMON 50mL",
    "bundling",
    ["dryness", "sensitive-skin", "dry"],
    114080,
    "2 produk",
    ["bundling4.jpeg", "ceramon2.jpeg", "ceramon3.jpeg", "ceramon4.jpeg"],
    {
      id: "Stok dua CeraMON full-size, hemat untuk pemakaian harian.",
      en: "Stock up on two full-size CeraMON, the daily-use deal.",
    },
    {
      id: "CeraMON Barrier Moistfull Gel dirancang untuk semua jenis kulit. Bundle dua botol untuk kamu yang sudah cocok dengan CeraMON dan butuh stok untuk pemakaian harian, atau ingin berbagi dengan teman.",
      en: "CeraMON Barrier Moistfull Gel is for all skin types. Two-bottle bundle for those already loyal to CeraMON who need a steady supply, or who want to share with a friend.",
    },
    "Aqua, Glycerin, Niacinamide, Sodium Hyaluronate, Polyglutamic Acid, Ceramide NP, Salmon DNA, Centella Asiatica Extract, Phenoxyethanol.",
    {
      id: "Pagi dan malam, setelah toner.",
      en: "Morning and night, after toner.",
    },
    { rating: 4.9, reviewCount: 73, comparePrice: 118000, bundle: true },
  ),

  make(
    "p13",
    "bundle-3-confident",
    "Bundle 3 Confident Clay Mask",
    "bundling",
    ["acne"],
    49680,
    "3 produk",
    ["bundling5.jpeg", "fancy2.jpeg", "fancy3.jpeg"],
    {
      id: "Tiga Confident Clay Mask untuk kulit yang sering breakout.",
      en: "Three Confident Clay Masks for breakout-prone skin.",
    },
    {
      id: "Confident meredakan bruntusan atau jerawat sedang sampai berat, mengontrol minyak berlebih, dan berfungsi sebagai gentle exfoliator. Tiga botol untuk pemakaian rutin sepanjang bulan.",
      en: "Confident calms moderate to heavy breakouts, controls excess oil, and works as a gentle exfoliator. Three jars for routine use through the month.",
    },
    "Bentonite Clay, Camellia Sinensis (Matcha) Leaf Extract, Kaolin, Allantoin, Niacinamide.",
    {
      id: "1 sampai 2 kali seminggu, malam hari sebelum tidur.",
      en: "1 to 2 times a week, at night before bed.",
    },
    { rating: 4.6, reviewCount: 44, comparePrice: 54000, bundle: true },
  ),
];

// ----- Banners ----------------------------------------------------------------------
export const banners = [
  {
    id: "b1",
    eyebrow: { id: "Bundling pelajar", en: "Student bundle" },
    title: {
      id: "Glowing Set\nuntuk pelajar\nyang serius.",
      en: "Glowing Set\nfor students\nwho mean it.",
    },
    body: {
      id: "CeraMON 50mL plus Reset & Restart Oil. Dua langkah untuk barrier yang sehat dan bekas jerawat yang memudar.",
      en: "CeraMON 50mL plus Reset & Restart Oil. Two steps for a healthy barrier and fading acne marks.",
    },
    image: "/images/products/bundling2.jpeg",
    cta: { id: "Beli Glowing Set", en: "Shop Glowing Set" },
    ctaHref: "/products/glowing-set",
  },
  {
    id: "b2",
    eyebrow: { id: "Baru di rak", en: "New on the shelf" },
    title: {
      id: "Rare Clay Mask,\n6 bahan,\n0 drama.",
      en: "Rare Clay Mask,\n6 ingredients,\n0 drama.",
    },
    body: {
      id: "All-in-one mask yang mengeksfoliasi, mencerahkan, dan meredakan jerawat sekaligus.",
      en: "An all-in-one mask that exfoliates, brightens, and calms acne in one step.",
    },
    image: "/images/products/rare.jpeg",
    cta: { id: "Lihat Rare Mask", en: "View Rare Mask" },
    ctaHref: "/products/rare-clay-mask",
  },
];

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
    image: "/images/stores/leora-pare.jpeg",
  },
  {
    name: "Leora Cabang Kediri",
    city: "Kediri",
    region: "Jawa Timur",
    address:
      "Jl. Hayam Wuruk No. 8, Dandangan, Kec. Kota, Kota Kediri, Jawa Timur 64129. Depan Plaza Telkom.",
    phone: "0811 354 488",
    image: "/images/stores/leora-kediri.jpg",
  },
];

// ----- Helpers ----------------------------------------------------------------------
export function getProduct(slug: string) {
  return products.find((p) => p.slug === slug);
}

export function getRelated(p: Product, count = 4) {
  return products
    .filter(
      (other) =>
        other.id !== p.id &&
        (other.category === p.category || other.concerns.some((c) => p.concerns.includes(c))),
    )
    .slice(0, count);
}
