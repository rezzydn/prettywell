"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { products } from "@/lib/data";
import { useLocale } from "@/lib/locale-provider";
import { Reveal, RevealStagger } from "@/components/common/scroll-reveal";
import { ProductCard } from "@/components/products/product-card";

export function Bundles() {
  const { t } = useLocale();
  const bundleProducts = products.filter((p) => p.bundle);

  return (
    <section className="bg-paper">
      <div className="container-bleed py-16 lg:py-24">
        <Reveal className="max-w-3xl">
          <div className="eyebrow text-brand">{t.home.bundle.eyebrow}</div>
          <h2 className="mt-3 font-display text-3xl md:text-5xl lg:text-6xl tracking-tight balance">
            {t.home.bundle.title}
          </h2>
        </Reveal>

        <RevealStagger
          className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-12"
          stagger={0.08}
        >
          {bundleProducts.map((p) => (
            <div key={p.id}>
              <ProductCard product={p} variant="default" />
            </div>
          ))}
        </RevealStagger>

        <div className="mt-12 flex justify-center">
          <Link
            href="/products?category=bundling"
            className="inline-flex items-center gap-2 text-sm text-ink hover:text-brand link-underline"
          >
            {t.home.bundle.cta}
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
