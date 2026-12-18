"use client";

import Link from "next/link";
import { ArrowDown, ArrowRight, ArrowUpRight } from "lucide-react";
import type { JobType } from "@prisma/client";
import { PageHeader } from "@/components/products/page-header";
import { Reveal, RevealStagger } from "@/components/common/scroll-reveal";
import { ParallaxImage } from "@/components/common/parallax";
import { assetUrl } from "@/lib/assets";
import { pick, type L } from "@/lib/pages/schema";
import type { CareersContent } from "@/lib/pages/careers";
import { JOB_TYPE_LABEL } from "@/lib/careers";

export type JobListItem = {
  slug: string;
  title: string;
  department: string;
  location: string;
  type: JobType;
  summary: string;
};

export function CareersView({ content: p, jobs }: { content: CareersContent; jobs: JobListItem[] }) {
  // /careers is Indonesian only, whatever the site language is.
  const t = (v: L) => pick(v, "id");
  const hasJobs = jobs.length > 0;
  const steps = p.process.steps;

  return (
    <>
      <PageHeader
        eyebrow={t(p.header.eyebrow)}
        title={[t(p.header.titleTop), t(p.header.titleBottom)]}
        subtitle={t(p.header.subtitle)}
        aside={
          <a
            href="#lowongan"
            className="group mt-6 inline-flex items-center gap-3 rounded-full border border-line py-2 pl-2 pr-5 text-sm transition-colors hover:border-brand/40"
          >
            {hasJobs ? (
              <span className="inline-flex h-8 min-w-8 items-center justify-center rounded-full bg-brand px-2 font-medium tabular-nums text-paper">
                {jobs.length}
              </span>
            ) : (
              <span aria-hidden className="ml-2 h-2 w-2 rounded-full bg-brand" />
            )}
            <span className="text-ink">
              {hasJobs ? "posisi sedang dibuka" : "Lamaran umum selalu dibuka"}
            </span>
            <ArrowDown className="h-4 w-4 text-brand transition-transform group-hover:translate-y-0.5" aria-hidden />
          </a>
        }
      />

      {/* Openings */}
      <section id="lowongan" aria-labelledby="openings-h" className="container-bleed scroll-mt-28 py-14 lg:py-20">
        <div className="eyebrow text-brand">{t(p.openings.eyebrow)}</div>
        <h2 id="openings-h" className="mt-3 font-display text-3xl tracking-tight md:text-5xl balance">
          {t(p.openings.title)}
        </h2>

        {hasJobs ? (
          <RevealStagger as="ul" className="mt-10 border-t border-ink/15">
            {jobs.map((j, i) => (
              <li key={j.slug} className="border-b border-ink/15">
                <Link
                  href={`/careers/${j.slug}`}
                  className="group grid grid-cols-[2.5rem_minmax(0,1fr)] items-start gap-x-4 gap-y-4 py-7 md:grid-cols-[4rem_minmax(0,1fr)_auto] md:items-center md:gap-x-8 md:py-9"
                >
                  <span className="pt-1 font-display text-2xl leading-none text-brand/60 tabular-nums md:text-3xl">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-display text-2xl leading-tight tracking-tight transition-colors group-hover:text-brand md:text-4xl">
                      {j.title}
                    </h3>
                    <div className="mt-3 flex flex-wrap items-center gap-2 text-[13px]">
                      <Chip strong>{JOB_TYPE_LABEL[j.type].id}</Chip>
                      <Chip>{j.department}</Chip>
                      <Chip>{j.location}</Chip>
                    </div>
                    {j.summary && <p className="mt-4 max-w-2xl leading-relaxed text-ink-muted pretty">{j.summary}</p>}
                  </div>
                  <span
                    aria-hidden
                    className="col-start-2 inline-flex h-12 w-12 items-center justify-center rounded-full border border-ink/15 text-brand transition-colors duration-300 group-hover:border-brand group-hover:bg-brand group-hover:text-paper md:col-start-auto md:h-14 md:w-14"
                  >
                    <ArrowRight className="h-5 w-5 transition-transform duration-300 group-hover:translate-x-0.5" />
                  </span>
                </Link>
              </li>
            ))}
          </RevealStagger>
        ) : (
          <Reveal className="mt-10">
            <div className="grid gap-8 rounded-3xl bg-brand p-8 text-paper md:grid-cols-[minmax(0,1fr)_auto] md:items-end md:p-12">
              <div className="max-w-xl">
                <p className="font-display text-3xl leading-tight tracking-tight md:text-4xl">
                  Belum ada posisi yang dibuka.
                </p>
                <p className="mt-4 leading-relaxed text-paper/85">{t(p.openings.empty)}</p>
              </div>
              <OpenApplicationButton label={t(p.general.cta)} />
            </div>
          </Reveal>
        )}
      </section>

      {/* Why, beside a photo */}
      {p.why.items.length > 0 && (
        <section aria-labelledby="why-h" className="container-bleed pb-16 lg:pb-24">
          <div className="grid grid-cols-1 gap-x-12 gap-y-10 lg:grid-cols-12 lg:items-center xl:gap-x-20">
            {p.why.image && (
              <Reveal className="lg:col-span-5">
                <ParallaxImage
                  src={assetUrl(p.why.image)}
                  alt={t(p.why.imageAlt)}
                  className="aspect-[4/5] overflow-hidden rounded-3xl bg-bone"
                  speed={0.15}
                />
              </Reveal>
            )}
            <div className={p.why.image ? "lg:col-span-6 lg:col-start-7" : "lg:col-span-8"}>
              <div className="eyebrow text-brand">{t(p.why.eyebrow)}</div>
              <h2 id="why-h" className="mt-3 font-display text-3xl tracking-tight md:text-5xl balance">
                {t(p.why.title)}
              </h2>
              <RevealStagger as="ol" className="mt-10 divide-y divide-line border-y border-line">
                {p.why.items.map((w, i) => (
                  <li key={i} className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-4 py-6">
                    <span className="font-display text-xl leading-tight text-brand tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                    <div>
                      <h3 className="font-display text-2xl leading-tight tracking-tight">{t(w.title)}</h3>
                      <p className="mt-2 max-w-prose leading-relaxed text-ink-muted pretty">{t(w.body)}</p>
                    </div>
                  </li>
                ))}
              </RevealStagger>
            </div>
          </div>
        </section>
      )}

      {/* How we hire */}
      {steps.length > 0 && (
        <section aria-labelledby="process-h" className="bg-brand-tint">
          <div className="container-bleed py-16 lg:py-24">
            <div className="eyebrow text-brand">{t(p.process.eyebrow)}</div>
            <h2 id="process-h" className="mt-3 font-display text-3xl tracking-tight md:text-5xl balance">
              {t(p.process.title)}
            </h2>

            <RevealStagger
              as="ol"
              className={
                steps.length >= 4
                  ? "mt-10 grid gap-8 sm:mt-12 sm:grid-cols-2 sm:gap-10 lg:grid-cols-4 lg:gap-8"
                  : "mt-10 grid gap-8 sm:mt-12 sm:grid-cols-2 sm:gap-10 lg:grid-cols-3 lg:gap-8"
              }
            >
              {steps.map((s, i) => (
                <li key={i} className="relative grid grid-cols-[2.75rem_minmax(0,1fr)] gap-x-4 sm:block">
                  {/* Connecting line to the next step, desktop only. */}
                  {i < steps.length - 1 && (
                    <span aria-hidden className="absolute left-14 right-0 top-6 hidden h-px bg-brand/25 lg:block" />
                  )}
                  <span className="relative inline-flex h-11 w-11 items-center justify-center rounded-full bg-brand font-display text-lg tabular-nums text-paper sm:h-12 sm:w-12 sm:text-xl">
                    {i + 1}
                  </span>
                  <div>
                    <h3 className="pt-1.5 font-display text-2xl tracking-tight sm:mt-5 sm:pt-0">{t(s.title)}</h3>
                    <p className="mt-2 max-w-xs leading-relaxed text-ink-muted pretty">{t(s.body)}</p>
                  </div>
                </li>
              ))}
            </RevealStagger>

            {t(p.process.note) && (
              <p className="mt-12 max-w-xl border-t border-brand/20 pt-6 text-[15px] leading-relaxed text-ink">{t(p.process.note)}</p>
            )}
          </div>
        </section>
      )}

      {/* Open application: only when there are openings; otherwise the openings block already offers it. */}
      {hasJobs && (
        <section className="container-bleed py-16 lg:py-24">
          <Reveal>
            <div className="grid gap-8 rounded-3xl bg-brand p-8 text-paper md:grid-cols-[minmax(0,1fr)_auto] md:items-end md:p-12">
              <div className="max-w-xl">
                <h2 className="font-display text-3xl leading-tight tracking-tight md:text-4xl">{t(p.general.title)}</h2>
                <p className="mt-4 leading-relaxed text-paper/85">{t(p.general.body)}</p>
              </div>
              <OpenApplicationButton label={t(p.general.cta)} />
            </div>
          </Reveal>
        </section>
      )}
    </>
  );
}

function OpenApplicationButton({ label }: { label: string }) {
  return (
    <Link
      href="/careers/apply"
      className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-paper px-6 text-sm font-medium text-brand transition-colors hover:bg-brand-tint"
    >
      {label}
      <ArrowUpRight className="h-4 w-4" aria-hidden />
    </Link>
  );
}

function Chip({ strong, children }: { strong?: boolean; children: React.ReactNode }) {
  return (
    <span className={strong ? "rounded-full bg-brand px-3 py-1 text-paper" : "rounded-full border border-ink/15 px-3 py-1 text-ink-muted"}>
      {children}
    </span>
  );
}
