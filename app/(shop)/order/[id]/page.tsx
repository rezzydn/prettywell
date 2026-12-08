import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { assetUrl } from "@/lib/assets";
import { refreshOrder } from "@/lib/orders";
import { OrderView, type OrderViewData } from "@/components/order/order-view";

export const dynamic = "force-dynamic";
export const metadata = { title: "Order", robots: { index: false } };

// The cuid in the URL is the access key: only the buyer (and Xendit's redirect) has it.
export default async function OrderPage({ params }: { params: { id: string } }) {
  const found = await prisma.order.findUnique({ where: { id: params.id } });
  if (!found) notFound();

  const order = await refreshOrder(found);
  const items = await prisma.orderItem.findMany({ where: { orderId: order.id }, orderBy: { id: "asc" } });

  const data: OrderViewData = {
    number: order.number,
    status: order.status,
    paymentMethod: order.paymentMethod,
    name: order.name,
    email: order.email,
    address: `${order.address}, ${order.city} ${order.postalCode}`,
    shippingMethod: order.shippingMethod,
    subtotal: order.subtotal,
    shippingFee: order.shippingFee,
    total: order.total,
    invoiceUrl:
      order.status === "PENDING" && order.invoiceUrl && (!order.invoiceExpiresAt || order.invoiceExpiresAt > new Date())
        ? order.invoiceUrl
        : null,
    invoiceExpiresAt: order.invoiceExpiresAt?.toISOString() ?? null,
    paidAt: order.paidAt?.toISOString() ?? null,
    paidChannel: order.paidChannel,
    createdAt: order.createdAt.toISOString(),
    items: items.map((i) => ({
      name: i.name,
      size: i.size,
      qty: i.qty,
      price: i.price,
      image: assetUrl(i.image),
    })),
  };

  return <OrderView order={data} />;
}
