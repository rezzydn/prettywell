"use client";

import { useEffect, useState } from "react";
import { useLocale } from "@/lib/locale-provider";
import { cn } from "@/lib/utils";

const messages = {
  id: [
    "Potongan Rp15.000 pakai kode ONGR01",
    "Harga resmi, langsung dari brand",
    "Konsultasi kulit gratis, Senin–Sabtu 09.00–16.00 WIB",
  ],
  en: [
    "Rp15,000 off with code ONGR01",
    "Official price, straight from the brand",
    "Free skin consultations, Mon–Sat 9am–4pm WIB",
  ],
};

/**
 * Calm, static strip: all three messages side by side on wide screens; on phones one
 * message at a time, rotating every few seconds (held still for reduced motion).
 */
export function PromoBar() {
  const { locale } = useLocale();
  const items = messages[locale];
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => setIndex((i) => (i + 1) % items.length), 5000);
    return () => window.clearInterval(id);
  }, [items.length]);

  return (
    <div className="bg-brand text-paper text-[13px] leading-none">
      <div className="container-bleed h-9 flex items-center justify-center">
        <ul className="hidden xl:flex items-center gap-x-6 whitespace-nowrap">
          {items.map((m, i) => (
            <li key={m} className="flex items-center gap-x-6">
              {i > 0 && <span className="h-1 w-1 rounded-full bg-paper/50" aria-hidden />}
              {m}
            </li>
          ))}
        </ul>
        <div className="xl:hidden relative h-full w-full" aria-live="off">
          {items.map((m, i) => (
            <p
              key={m}
              aria-hidden={i !== index}
              className={cn(
                "absolute inset-0 flex items-center justify-center text-center transition-opacity duration-500 ease-out-quart",
                i === index ? "opacity-100" : "opacity-0",
              )}
            >
              {m}
            </p>
          ))}
        </div>
      </div>
    </div>
  );
}
