"use client";

import { useLocale } from "@/lib/locale-provider";

const messages = {
  id: [
    "Subsidi Ongkir, gunakan kode ONGR01",
    "Harga Terbaik, 100% harga official Prettywell",
    "Free Konsultasi, Senin sampai Sabtu jam 09.00 sampai 16.00 WIB",
  ],
  en: [
    "Shipping Subsidy, use code ONGR01",
    "Best Price, 100% official Prettywell",
    "Free Consultation, Mon to Sat, 9am to 4pm Jakarta time",
  ],
};

export function PromoBar() {
  const { locale } = useLocale();
  const items = messages[locale];
  const doubled = [...items, ...items];

  return (
    <div className="bg-brand text-paper overflow-hidden border-b border-brand-ink/20">
      <div className="marquee py-2.5">
        {doubled.map((m, i) => (
          <span
            key={i}
            className="text-eyebrow flex items-center gap-3 px-6 whitespace-nowrap"
            aria-hidden={i >= items.length}
          >
            <span className="inline-block h-1 w-1 rounded-full bg-paper/60" />
            {m}
          </span>
        ))}
      </div>
    </div>
  );
}
