import { ShopFrame } from "@/components/layout/shop-frame";
import { StatusPage } from "@/components/common/status-page";

export const metadata = { title: "Halaman tidak ditemukan" };

/** Any address that matches no page. It sits outside the shop layout, so it brings the frame itself. */
export default function NotFound() {
  return (
    <ShopFrame>
      <StatusPage kind="notFound" />
    </ShopFrame>
  );
}
