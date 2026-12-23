import { CartView } from "@/components/cart/cart-view";
import { listConcerns } from "@/lib/catalog";

export const dynamic = "force-dynamic";
export const metadata = { title: "Keranjang", robots: { index: false, follow: false } };

export default async function CartPage() {
  return <CartView concerns={await listConcerns()} />;
}
