"use client";

import { ArrowUpRight } from "lucide-react";
import { useHomeContent } from "@/components/home/home-content-provider";
import { Reveal } from "@/components/common/scroll-reveal";

export function Marketplaces() {
  const { content, l } = useHomeContent();
  const live = content.marketplaces.links;
  if (live.length === 0) return null;

  return (
    <section className="bg-paper border-b border-line">
      <div className="container-bleed py-10 lg:py-12">
        <Reveal className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="eyebrow text-ink-soft">{l(content.marketplaces.eyebrow)}</div>
            <h2 className="mt-2 font-display text-2xl md:text-3xl tracking-tight">
              {l(content.marketplaces.title)}
            </h2>
          </div>
          <ul className="flex flex-wrap gap-2.5">
            {live.map((m) => (
              <li key={m.name}>
                <a
                  href={m.href}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="group inline-flex h-11 items-center gap-1.5 rounded-full border border-line px-5 text-sm text-ink transition-colors duration-300 ease-out-quart hover:border-brand hover:bg-brand hover:text-paper"
                >
                  {m.name}
                  <ArrowUpRight
                    className="h-3.5 w-3.5 text-ink-soft transition-colors group-hover:text-paper"
                    aria-hidden
                  />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
