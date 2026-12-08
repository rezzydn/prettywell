"use client";

import { CreditCard, MessageCircle, RotateCcw, BadgeCheck, Truck } from "lucide-react";
import { useHomeContent } from "@/components/home/home-content-provider";
import { Reveal, RevealStagger } from "@/components/common/scroll-reveal";

const ICONS = [Truck, BadgeCheck, MessageCircle, CreditCard, RotateCcw];

/** Shipping, pricing, consultation, payment and returns: one compact strip. */
export function Assurance() {
  const { content, l } = useHomeContent();
  const items = content.assurance.items.filter((it) => l(it.title));

  return (
    <section className="bg-brand-tint">
      <div className="container-bleed py-14 lg:py-20">
        <Reveal>
          <h2 className="font-display text-3xl md:text-4xl tracking-tight">{l(content.assurance.title)}</h2>
        </Reveal>

        <RevealStagger
          as="dl"
          className="mt-8 lg:mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-x-8 gap-y-7 border-t border-brand/15 pt-8"
          stagger={0.05}
          distance={14}
        >
          {items.map((item, i) => {
            const Icon = ICONS[i] ?? BadgeCheck;
            return (
              <div key={i}>
                <dt className="flex items-center gap-2.5 font-medium text-ink">
                  <Icon className="h-4 w-4 shrink-0 text-brand" aria-hidden />
                  {l(item.title)}
                </dt>
                <dd className="mt-2 text-sm text-ink-muted leading-relaxed pretty">{l(item.body)}</dd>
              </div>
            );
          })}
        </RevealStagger>
      </div>
    </section>
  );
}
