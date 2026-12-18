import type { Order } from "@prisma/client";
import { prisma } from "@/lib/db";
import { assetUrl } from "@/lib/assets";
import { FULFILLABLE, TAB_WHERE } from "@/lib/admin-orders";

/**
 * Real numbers for the studio dashboard.
 *
 * A "sale" is an order that counts as money in: paid online, or COD (paid to the courier on
 * delivery). Unpaid, expired and cancelled orders are left out. Days are Jakarta days (WIB).
 */

export const DASHBOARD_RANGES = [7, 14, 30] as const;
export type DashboardRange = (typeof DASHBOARD_RANGES)[number];
export const isDashboardRange = (v: unknown): v is DashboardRange => DASHBOARD_RANGES.includes(Number(v) as DashboardRange);

/** Stock at or under this shows up as "menipis". */
export const LOW_STOCK = 10;

const DAY = 24 * 60 * 60 * 1000;
const dayKey = (d: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(d); // YYYY-MM-DD
const wibMidnight = (key: string) => new Date(`${key}T00:00:00+07:00`);

export type DayPoint = { date: string; revenue: number; orders: number };
export type Delta = { pct: number | null; up: boolean } | null;

export type Dashboard = {
  range: DashboardRange;
  series: DayPoint[];
  revenue: number;
  orders: number;
  aov: number;
  newCustomers: number;
  deltas: { revenue: Delta; orders: Delta; aov: Delta; newCustomers: Delta };
  recent: Pick<Order, "id" | "number" | "name" | "email" | "total" | "status" | "paymentMethod" | "fulfillment" | "createdAt">[];
  recentItemCounts: Record<string, number>;
  top: { key: string; name: string; image: string; units: number; revenue: number; stockLevel: "low" | "out" | null }[];
  alerts: {
    toShip: number;
    unpaid: { count: number; total: number };
    outOfStock: { name: string }[];
    lowStock: { name: string; stock: number }[];
    promos: { code: string; used: number; limit: number | null }[];
    newApplications: number;
  };
  totalCustomers: number;
  generatedAt: Date;
};

/** % change from prev to cur; null pct when there was nothing before. */
function delta(cur: number, prev: number): Delta {
  if (!cur && !prev) return null;
  if (!prev) return { pct: null, up: true };
  return { pct: ((cur - prev) / prev) * 100, up: cur >= prev };
}

const safe = <T,>(p: Promise<T>, fallback: T) =>
  p.catch((err) => {
    console.error("[dashboard]", err);
    return fallback;
  });

export async function getDashboard(range: DashboardRange): Promise<Dashboard> {
  const now = new Date();
  const todayKey = dayKey(now);
  const start = new Date(wibMidnight(todayKey).getTime() - (range - 1) * DAY);
  const prevStart = new Date(start.getTime() - range * DAY);

  const [sales, recent, firstOrders, items, unpaid, toShip, products, promos, sellerApps, jobApps, customers] =
    await Promise.all([
      prisma.order.findMany({
        where: { AND: [FULFILLABLE, { createdAt: { gte: prevStart } }] },
        select: { id: true, total: true, email: true, createdAt: true },
      }),
      prisma.order.findMany({
        orderBy: { createdAt: "desc" },
        take: 6,
        select: {
          id: true, number: true, name: true, email: true, total: true, status: true,
          paymentMethod: true, fulfillment: true, createdAt: true,
          items: { select: { qty: true } },
        },
      }),
      // First sale per customer (by email), to count new customers.
      prisma.order.groupBy({ by: ["email"], where: FULFILLABLE, _min: { createdAt: true } }),
      prisma.orderItem.findMany({
        where: { order: { AND: [FULFILLABLE, { createdAt: { gte: start } }] } },
        select: { productId: true, slug: true, name: true, image: true, price: true, qty: true },
      }),
      prisma.order.aggregate({ where: { AND: [TAB_WHERE.unpaid, { OR: [{ invoiceExpiresAt: null }, { invoiceExpiresAt: { gt: now } }] }] }, _count: true, _sum: { total: true } }),
      prisma.order.count({ where: TAB_WHERE.ship }),
      safe(
        prisma.product.findMany({
          where: { isPublished: true },
          select: { id: true, name: true, stock: true, variants: { where: { isActive: true }, select: { name: true, stock: true } } },
        }),
        [],
      ),
      safe(
        prisma.promoCode.findMany({
          where: { isActive: true, OR: [{ endsAt: null }, { endsAt: { gt: now } }] },
          orderBy: { usedCount: "desc" },
          take: 2,
          select: { code: true, usedCount: true, usageLimit: true },
        }),
        [],
      ),
      safe(prisma.sellerApplication.count({ where: { status: "NEW" } }), 0),
      safe(prisma.jobApplication.count({ where: { status: "NEW" } }), 0),
      prisma.order.groupBy({ by: ["email"], where: FULFILLABLE }).then((r) => r.length),
    ]);

  // ----- Series and totals --------------------------------------------------------------
  const byDay = new Map<string, DayPoint>();
  for (let i = 0; i < range; i++) {
    const key = dayKey(new Date(start.getTime() + i * DAY + 12 * 60 * 60 * 1000));
    byDay.set(key, { date: key, revenue: 0, orders: 0 });
  }
  let prevRevenue = 0;
  let prevOrders = 0;
  for (const o of sales) {
    if (o.createdAt >= start) {
      const p = byDay.get(dayKey(o.createdAt));
      if (p) {
        p.revenue += o.total;
        p.orders += 1;
      }
    } else {
      prevRevenue += o.total;
      prevOrders += 1;
    }
  }
  const series = [...byDay.values()];
  const revenue = series.reduce((s, d) => s + d.revenue, 0);
  const orders = series.reduce((s, d) => s + d.orders, 0);
  const aov = orders ? Math.round(revenue / orders) : 0;
  const prevAov = prevOrders ? Math.round(prevRevenue / prevOrders) : 0;

  let newCustomers = 0;
  let prevNewCustomers = 0;
  for (const f of firstOrders) {
    const first = f._min.createdAt;
    if (!first) continue;
    if (first >= start) newCustomers++;
    else if (first >= prevStart) prevNewCustomers++;
  }

  // ----- Top products in the range --------------------------------------------------------
  const stockByProduct = new Map<string, number | null>();
  const outOfStock: { name: string }[] = [];
  const lowStock: { name: string; stock: number }[] = [];
  for (const p of products) {
    const tracked = p.variants.length ? p.variants.filter((v) => v.stock !== null) : p.stock !== null ? [{ name: "", stock: p.stock }] : [];
    for (const v of tracked) {
      const label = v.name ? `${p.name} · ${v.name}` : p.name;
      if (v.stock! <= 0) outOfStock.push({ name: label });
      else if (v.stock! <= LOW_STOCK) lowStock.push({ name: label, stock: v.stock! });
    }
    stockByProduct.set(p.id, tracked.length ? Math.min(...tracked.map((v) => v.stock!)) : null);
  }

  const topMap = new Map<string, Dashboard["top"][number]>();
  for (const it of items) {
    const key = it.productId ?? it.slug;
    const row = topMap.get(key) ?? { key, name: it.name, image: assetUrl(it.image), units: 0, revenue: 0, stockLevel: null };
    row.units += it.qty;
    row.revenue += it.price * it.qty;
    topMap.set(key, row);
  }
  const top = [...topMap.values()]
    .sort((a, b) => b.revenue - a.revenue || b.units - a.units)
    .slice(0, 5)
    .map((r) => {
      const s = stockByProduct.get(r.key);
      return { ...r, stockLevel: s == null ? null : s <= 0 ? ("out" as const) : s <= LOW_STOCK ? ("low" as const) : null };
    });

  return {
    range,
    series,
    revenue,
    orders,
    aov,
    newCustomers,
    deltas: {
      revenue: delta(revenue, prevRevenue),
      orders: delta(orders, prevOrders),
      aov: delta(aov, prevAov),
      newCustomers: delta(newCustomers, prevNewCustomers),
    },
    recent: recent.map(({ items: _items, ...o }) => o),
    recentItemCounts: Object.fromEntries(recent.map((o) => [o.id, o.items.reduce((s, i) => s + i.qty, 0)])),
    top,
    alerts: {
      toShip,
      unpaid: { count: unpaid._count, total: unpaid._sum.total ?? 0 },
      outOfStock,
      lowStock: lowStock.sort((a, b) => a.stock - b.stock),
      promos: promos.map((p) => ({ code: p.code, used: p.usedCount, limit: p.usageLimit })),
      newApplications: sellerApps + jobApps,
    },
    totalCustomers: customers,
    generatedAt: now,
  };
}
