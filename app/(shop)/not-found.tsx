import { StatusPage } from "@/components/common/status-page";

export const metadata = { title: "Halaman tidak ditemukan" };

/** notFound() inside the shop (unknown product, closed job): shown within the shop layout. */
export default function ShopNotFound() {
  return <StatusPage kind="notFound" />;
}
