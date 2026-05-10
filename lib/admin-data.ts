import { products } from "@/lib/data";

export type OrderStatus =
  | "unpaid"
  | "pending"
  | "paid"
  | "shipped"
  | "completed"
  | "cancelled"
  | "expired";

export type Order = {
  id: string;
  number: string;
  customer: { name: string; email: string; city: string };
  total: number;
  status: OrderStatus;
  channel: "Tokopedia" | "Shopee" | "TikTok" | "Direct";
  items: number;
  placedAt: string;
};

export type Customer = {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  province: string;
  lifetimeOrders: number;
  lifetimeSpend: number;
  joinedAt: string;
  tier: "Member" | "Reguler" | "VIP";
};

export type Discount = {
  id: string;
  code: string;
  description: string;
  type: "percent" | "fixed" | "shipping";
  value: number;
  used: number;
  cap: number;
  active: boolean;
  expiresAt: string;
};

export type AdminUser = {
  id: string;
  name: string;
  email: string;
  role: "Owner" | "Admin" | "Editor";
  initials: string;
};

export const adminUser: AdminUser = {
  id: "u-001",
  name: "Intan Kurnia",
  email: "intan@prettywell.co",
  role: "Owner",
  initials: "IK",
};

// 14-day revenue series (rupiah). Trend slightly upward with weekly rhythm.
export const revenueSeries: { date: string; revenue: number; orders: number }[] = [
  { date: "2026-04-27", revenue: 4_280_000, orders: 38 },
  { date: "2026-04-28", revenue: 3_910_000, orders: 32 },
  { date: "2026-04-29", revenue: 5_120_000, orders: 44 },
  { date: "2026-04-30", revenue: 6_480_000, orders: 56 },
  { date: "2026-05-01", revenue: 7_240_000, orders: 61 },
  { date: "2026-05-02", revenue: 5_870_000, orders: 49 },
  { date: "2026-05-03", revenue: 4_650_000, orders: 38 },
  { date: "2026-05-04", revenue: 5_380_000, orders: 45 },
  { date: "2026-05-05", revenue: 6_910_000, orders: 58 },
  { date: "2026-05-06", revenue: 7_540_000, orders: 64 },
  { date: "2026-05-07", revenue: 8_120_000, orders: 71 },
  { date: "2026-05-08", revenue: 9_280_000, orders: 78 },
  { date: "2026-05-09", revenue: 8_460_000, orders: 69 },
  { date: "2026-05-10", revenue: 6_830_000, orders: 55 },
];

const ORDER_NAMES: { name: string; email: string; city: string }[] = [
  { name: "Salsabila Putri", email: "salsa.p@gmail.com", city: "Jakarta" },
  { name: "Nadia Rahmadani", email: "nadia.r@yahoo.co.id", city: "Bandung" },
  { name: "Aulia Pramesti", email: "aulia.pram@gmail.com", city: "Surabaya" },
  { name: "Citra Maharani", email: "citra.mhr@gmail.com", city: "Yogyakarta" },
  { name: "Dewi Puspita", email: "dewi.p@gmail.com", city: "Semarang" },
  { name: "Larasati Indah", email: "lara.indah@gmail.com", city: "Malang" },
  { name: "Intan Pratiwi", email: "intan.prw@gmail.com", city: "Solo" },
  { name: "Mira Anggraini", email: "mira.angg@gmail.com", city: "Denpasar" },
  { name: "Rania Kusuma", email: "rania.k@gmail.com", city: "Medan" },
  { name: "Tasya Maulida", email: "tasya.m@gmail.com", city: "Bekasi" },
  { name: "Vivi Andini", email: "vivi.andini@gmail.com", city: "Tangerang" },
  { name: "Kirana Ayu", email: "kirana.ayu@gmail.com", city: "Depok" },
  { name: "Sekar Wulandari", email: "sekar.w@gmail.com", city: "Bogor" },
  { name: "Annisa Hapsari", email: "annisa.h@gmail.com", city: "Palembang" },
];

const CHANNELS: Order["channel"][] = ["Direct", "Tokopedia", "Shopee", "TikTok"];
const STATUSES: OrderStatus[] = [
  "paid",
  "paid",
  "paid",
  "shipped",
  "completed",
  "completed",
  "pending",
  "unpaid",
  "cancelled",
  "expired",
];

const seedRand = (seed: number) => {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
};

const rng = seedRand(42);

export const orders: Order[] = Array.from({ length: 28 }).map((_, i) => {
  const idx = Math.floor(rng() * ORDER_NAMES.length);
  const cust = ORDER_NAMES[idx];
  const items = 1 + Math.floor(rng() * 4);
  const base = 79_000 + Math.floor(rng() * 540_000);
  const total = items * base;
  const status = STATUSES[Math.floor(rng() * STATUSES.length)];
  const channel = CHANNELS[Math.floor(rng() * CHANNELS.length)];
  // Day offset 0-13 from today (today = 2026-05-10 in our timeline)
  const day = 10 - Math.floor(rng() * 14);
  const month = day < 1 ? 4 : 5;
  const adjDay = day < 1 ? 30 + day : day;
  const hour = String(8 + Math.floor(rng() * 12)).padStart(2, "0");
  const minute = String(Math.floor(rng() * 60)).padStart(2, "0");
  return {
    id: `o-${String(i + 1).padStart(4, "0")}`,
    number: `PW-2026-${String(1483 + i).padStart(5, "0")}`,
    customer: cust,
    total,
    status,
    channel,
    items,
    placedAt: `2026-${String(month).padStart(2, "0")}-${String(adjDay).padStart(2, "0")} ${hour}:${minute}`,
  };
});

export const customers: Customer[] = ORDER_NAMES.map((c, i) => ({
  id: `c-${String(i + 1).padStart(4, "0")}`,
  name: c.name,
  email: c.email,
  phone: `+62 8${String(1100000000 + Math.floor(rng() * 800000000)).slice(0, 9)}`,
  city: c.city,
  province:
    c.city === "Jakarta" || c.city === "Tangerang" || c.city === "Bekasi" || c.city === "Depok" || c.city === "Bogor"
      ? "DKI Jakarta / Jabodetabek"
      : c.city === "Bandung"
        ? "Jawa Barat"
        : c.city === "Surabaya" || c.city === "Malang"
          ? "Jawa Timur"
          : c.city === "Yogyakarta" || c.city === "Solo"
            ? "DIY / Jawa Tengah"
            : c.city === "Semarang"
              ? "Jawa Tengah"
              : c.city === "Denpasar"
                ? "Bali"
                : c.city === "Medan"
                  ? "Sumatera Utara"
                  : "Sumatera Selatan",
  lifetimeOrders: 1 + Math.floor(rng() * 9),
  lifetimeSpend: 79_000 + Math.floor(rng() * 4_500_000),
  joinedAt: `2025-${String(1 + Math.floor(rng() * 12)).padStart(2, "0")}-${String(1 + Math.floor(rng() * 28)).padStart(2, "0")}`,
  tier: rng() > 0.85 ? "VIP" : rng() > 0.45 ? "Reguler" : "Member",
}));

export const discounts: Discount[] = [
  {
    id: "d-001",
    code: "ONGR01",
    description: "Subsidi ongkir nasional",
    type: "shipping",
    value: 15000,
    used: 248,
    cap: 1000,
    active: true,
    expiresAt: "2026-12-31",
  },
  {
    id: "d-002",
    code: "PWGLOW",
    description: "Diskon 15% paket bundling",
    type: "percent",
    value: 15,
    used: 64,
    cap: 200,
    active: true,
    expiresAt: "2026-06-30",
  },
  {
    id: "d-003",
    code: "PELAJAR10",
    description: "Diskon Rp 10.000 untuk pelajar (KTP/Kartu Pelajar)",
    type: "fixed",
    value: 10_000,
    used: 412,
    cap: 1500,
    active: true,
    expiresAt: "2026-08-17",
  },
  {
    id: "d-004",
    code: "WELCOME",
    description: "Welcome new member, diskon 20%",
    type: "percent",
    value: 20,
    used: 38,
    cap: 100,
    active: true,
    expiresAt: "2026-12-31",
  },
  {
    id: "d-005",
    code: "RAMADHAN26",
    description: "Promo Ramadhan 25% (kadaluwarsa)",
    type: "percent",
    value: 25,
    used: 156,
    cap: 250,
    active: false,
    expiresAt: "2026-04-09",
  },
];

// Top selling products derived from real product list
export const topProducts = products.slice(0, 5).map((p, i) => ({
  id: p.id,
  name: p.name,
  image: p.images[0],
  category: p.category,
  unitsSold: 480 - i * 87 + Math.floor(rng() * 60),
  revenue: (480 - i * 87) * p.price,
  stockLevel: p.id === "p02" ? "low" : p.id === "p05" ? "out" : "ok",
}));

export const formatRupiah = (n: number) =>
  `Rp ${n.toLocaleString("id-ID", { maximumFractionDigits: 0 })}`;

export const formatRupiahShort = (n: number) => {
  if (n >= 1_000_000) return `Rp ${(n / 1_000_000).toFixed(1)}jt`;
  if (n >= 1_000) return `Rp ${Math.round(n / 1_000)}rb`;
  return `Rp ${n}`;
};

export const orderStatusLabel: Record<OrderStatus, { id: string; en: string; tone: "neutral" | "warn" | "pos" | "neg" | "info" }> = {
  unpaid: { id: "Belum Bayar", en: "Unpaid", tone: "warn" },
  pending: { id: "Pending", en: "Pending", tone: "info" },
  paid: { id: "Terbayar", en: "Paid", tone: "pos" },
  shipped: { id: "Dikirim", en: "Shipped", tone: "info" },
  completed: { id: "Selesai", en: "Completed", tone: "pos" },
  cancelled: { id: "Dibatalkan", en: "Cancelled", tone: "neg" },
  expired: { id: "Kadaluwarsa", en: "Expired", tone: "neg" },
};
