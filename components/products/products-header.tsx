"use client";

import { useLocale } from "@/lib/locale-provider";
import { PageHeader } from "@/components/products/page-header";

export function ProductsHeader() {
  const { locale } = useLocale();
  return (
    <PageHeader
      eyebrow={locale === "id" ? "Etalase" : "The shelf"}
      title={
        locale === "id"
          ? ["Semua produk,", "satu rak,", "tanpa drama."]
          : ["All products,", "one shelf,", "no drama."]
      }
      subtitle={
        locale === "id"
          ? "Cari berdasarkan kategori atau concern. Semua produk lulus uji dermatologi independen dan ramah pelajar."
          : "Browse by category or concern. Every product is dermatologist-tested and student-priced."
      }
    />
  );
}
