import { prisma } from "@/lib/db";

export type NavBadge = { count: number; label?: string; tone: "alert" | "quiet"; title: string };
export type NavCounts = Partial<Record<"orders" | "products" | "discounts" | "banners" | "stores", NavBadge>>;

/** Each query fails soft (e.g. a table not migrated yet) so the studio still renders. */
const safe = <T,>(p: Promise<T>) => p.catch(() => null);

export async function getNavCounts(): Promise<NavCounts> {
  const [toProcess, awaitingPayment, products, promos, banners, stores] = await Promise.all([
    // Paid online orders, plus COD orders (paid on delivery), are ready to pack.
    safe(
      prisma.order.count({
        where: { OR: [{ status: "PAID" }, { status: "PENDING", paymentMethod: "COD" }] },
      }),
    ),
    safe(prisma.order.count({ where: { status: "PENDING", NOT: { paymentMethod: "COD" } } })),
    safe(prisma.product.count({ where: { isPublished: true } })),
    safe(prisma.promoCode.count({ where: { isActive: true } })),
    safe(prisma.banner.count({ where: { isActive: true } })),
    safe(prisma.store.count()),
  ]);

  const counts: NavCounts = {};
  if (toProcess) {
    counts.orders = { count: toProcess, label: "diproses", tone: "alert", title: `${toProcess} pesanan perlu diproses` };
  } else if (awaitingPayment) {
    counts.orders = {
      count: awaitingPayment,
      label: "menunggu",
      tone: "quiet",
      title: `${awaitingPayment} pesanan menunggu pembayaran`,
    };
  }
  if (products !== null) counts.products = { count: products, tone: "quiet", title: `${products} produk tayang` };
  if (promos !== null) counts.discounts = { count: promos, label: "aktif", tone: "quiet", title: `${promos} kode promo aktif` };
  if (banners !== null) counts.banners = { count: banners, label: "aktif", tone: "quiet", title: `${banners} banner aktif` };
  if (stores !== null) counts.stores = { count: stores, tone: "quiet", title: `${stores} toko offline` };
  return counts;
}
