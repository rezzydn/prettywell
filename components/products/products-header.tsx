"use client";

import { useLocale } from "@/lib/locale-provider";
import { PageHeader } from "@/components/products/page-header";

export function ProductsHeader() {
  const { locale } = useLocale();
  const id = locale === "id";

  return (
    <PageHeader
      eyebrow={id ? "Etalase" : "The shelf"}
      title={id ? ["Semua produk,", "satu rak tanpa drama."] : ["All products,", "one shelf, no drama."]}
      subtitle={
        id
          ? "Mulai dari concern kulitmu atau jenis produknya. Komposisi lengkap ada di setiap halaman produk."
          : "Start from your skin concern or the product type. Full ingredient lists are on every product page."
      }
    />
  );
}
