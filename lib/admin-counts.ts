import { prisma } from "@/lib/db";
import { TAB_WHERE } from "@/lib/admin-orders";

export type NavBadge = { count: number; label?: string; tone: "alert" | "quiet"; title: string };
export type NavCounts = Partial<Record<"orders" | "products" | "discounts" | "banners" | "sellers" | "careers", NavBadge>>;

/** Each query fails soft (e.g. a table not migrated yet) so the studio still renders. */
const safe = <T,>(p: Promise<T>) => p.catch(() => null);

export async function getNavCounts(): Promise<NavCounts> {
  const [toProcess, awaitingPayment, products, promos, banners, newSellers, newJobApps] = await Promise.all([
    // Paid online orders, plus COD orders (paid on delivery), not shipped yet.
    safe(
      prisma.order.count({ where: TAB_WHERE.ship }),
    ),
    safe(prisma.order.count({ where: { status: "PENDING", NOT: { paymentMethod: "COD" } } })),
    safe(prisma.product.count({ where: { isPublished: true } })),
    safe(prisma.promoCode.count({ where: { isActive: true } })),
    safe(prisma.banner.count({ where: { isActive: true } })),
    safe(prisma.sellerApplication.count({ where: { status: "NEW" } })),
    safe(prisma.jobApplication.count({ where: { status: "NEW" } })),
  ]);

  const counts: NavCounts = {};
  if (toProcess) {
    counts.orders = { count: toProcess, label: "perlu kirim", tone: "alert", title: `${toProcess} pesanan perlu dikemas dan dikirim` };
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
  if (newSellers) {
    counts.sellers = { count: newSellers, label: "baru", tone: "alert", title: `${newSellers} aplikasi mitra belum dibalas` };
  }
  if (newJobApps) {
    counts.careers = { count: newJobApps, label: "baru", tone: "alert", title: `${newJobApps} lamaran kerja belum dibalas` };
  }
  return counts;
}
