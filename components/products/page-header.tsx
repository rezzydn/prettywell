"use client";

import { useLocale } from "@/lib/locale-provider";

export function PageHeader({
  eyebrow,
  title,
  subtitle,
}: {
  eyebrow?: string;
  title: string | string[];
  subtitle?: string;
}) {
  const titleArr = Array.isArray(title) ? title : [title];
  return (
    <section className="bg-paper">
      <div className="container-bleed pt-12 lg:pt-20 pb-10 lg:pb-14">
        {eyebrow && <div className="eyebrow text-brand mb-4">{eyebrow}</div>}
        <h1 className="font-display tracking-tight text-5xl md:text-7xl lg:text-8xl leading-[0.95] balance">
          {titleArr.map((line, i) => (
            <span key={i} className={i === 1 ? "block italic font-light text-brand" : "block"}>
              {line}
            </span>
          ))}
        </h1>
        {subtitle && (
          <p className="mt-6 max-w-prose text-base md:text-lg text-ink-muted leading-relaxed pretty">
            {subtitle}
          </p>
        )}
      </div>
      <div className="hairline" />
    </section>
  );
}
