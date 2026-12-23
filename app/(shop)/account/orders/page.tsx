import { redirect } from "next/navigation";
import { OrdersView } from "@/components/account/orders-view";
import { getCurrentCustomer } from "@/lib/customer-auth";
import { listMemberOrders } from "@/lib/customer-orders";

export const metadata = { title: "Pesanan saya", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

const PER_PAGE = 20;

export default async function OrdersPage({ searchParams }: { searchParams: { page?: string } }) {
  const me = await getCurrentCustomer();
  if (!me) redirect("/account/login?next=/account/orders");
  const page = Math.max(1, Number.parseInt(searchParams.page ?? "1", 10) || 1);
  const { orders, total } = await listMemberOrders(me, PER_PAGE, (page - 1) * PER_PAGE);
  return <OrdersView orders={orders} page={page} pages={Math.max(1, Math.ceil(total / PER_PAGE))} verified={!!me.emailVerifiedAt} />;
}
