"use client";

import Link from "next/link";
import { ArrowRight, ArrowUpRight, MessageCircle } from "lucide-react";
import { useLocale } from "@/lib/locale-provider";
import { PageHeader } from "@/components/products/page-header";
import { Reveal } from "@/components/common/scroll-reveal";
import { cn } from "@/lib/utils";
import { CtaLink, isWhatsApp } from "@/components/common/cta-link";
import { pick, type L } from "@/lib/pages/schema";
import { CODE_TOKEN, type MembershipContent } from "@/lib/pages/membership";


/* Each step climbs and deepens in colour: the page's one idea, drawn. */
const COLS: Record<number, string> = { 1: "md:max-w-md", 2: "md:grid-cols-2", 3: "md:grid-cols-3" };

const steps = [
  { box: "bg-bone text-ink md:min-h-[300px]", muted: "text-ink-muted", dot: "bg-brand" },
  { box: "bg-brand-tint text-ink md:min-h-[380px]", muted: "text-ink-muted", dot: "bg-brand" },
  { box: "bg-brand text-paper md:min-h-[460px]", muted: "text-paper/75", dot: "bg-paper" },
];

export function MembershipView({ content: p, member }: { content: MembershipContent; member: boolean }) {
  const { locale } = useLocale();
  const t = (v: L) => pick(v, locale);
  const c = {
    eyebrow: t(p.header.eyebrow),
    title: [t(p.header.titleTop), t(p.header.titleBottom)],
    subtitle: t(p.header.subtitle),
    waitEyebrow: t(p.waitlist.eyebrow),
    waitTitle: t(p.waitlist.title),
    waitBody: t(p.waitlist.body),
    waitCta: t(p.waitlist.cta),
    planEyebrow: t(p.plan.eyebrow),
    planTitle: [t(p.plan.titleTop), t(p.plan.titleBottom)],
    planNote: t(p.plan.note),
    tiers: p.plan.tiers.map((x) => ({
      name: t(x.name),
      how: t(x.how),
      perks: t(x.perks)
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
    })),
    nowEyebrow: t(p.now.eyebrow),
    nowTitle: t(p.now.title),
    now: p.now.items.map((x) => ({ title: t(x.title), body: t(x.body), cta: t(x.cta), href: x.href })),
  };
  // Fewer tiers start higher up the staircase, so the last one is always the plum step.
  const offset = steps.length - c.tiers.length;

  return (
    <>
      <PageHeader eyebrow={c.eyebrow} title={[...c.title]} subtitle={c.subtitle} />

      {/* Join: accounts are live, so the one action is signing up (or opening the account). */}
      <section className="container-bleed pt-10 lg:pt-14">
        <Reveal>
          <div className="grid grid-cols-1 items-end gap-8 rounded-3xl bg-brand px-6 py-12 text-paper sm:px-10 lg:grid-cols-12 lg:px-14 lg:py-16">
            <div className="lg:col-span-7">
              <div className="eyebrow text-paper/70">{c.waitEyebrow}</div>
              <h2 className="mt-4 font-display text-4xl leading-[1.02] tracking-tight text-paper balance md:text-6xl">
                {c.waitTitle}
              </h2>
              <p className="mt-5 max-w-md leading-relaxed text-paper/80 pretty">{c.waitBody}</p>
            </div>
            <div className="lg:col-span-5 lg:flex lg:justify-end">
              <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                <Link
                  href={member ? "/account" : "/account/register"}
                  className="inline-flex h-12 items-center gap-2 rounded-full bg-paper px-6 text-sm font-medium text-brand transition-colors duration-200 hover:bg-brand-tint"
                >
                  {member ? (locale === "id" ? "Lihat tingkatku" : "See my tier") : c.waitCta}
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
                {!member && (
                  <Link href="/account/login?next=/account" className="text-sm text-paper/85 underline-offset-4 hover:text-paper hover:underline">
                    {locale === "id" ? "Sudah punya akun? Masuk" : "Have an account? Sign in"}
                  </Link>
                )}
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* Planned tiers as a staircase */}
      <section className="container-bleed pt-20 lg:pt-28">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <div className="eyebrow text-brand">{c.planEyebrow}</div>
            <h2 className="mt-4 font-display text-4xl leading-[1.02] tracking-tight balance md:text-6xl">
              {c.planTitle[0]}
              <span className="block font-light italic text-brand">{c.planTitle[1]}</span>
            </h2>
          </div>
          <p className="max-w-sm text-sm text-ink-soft pretty lg:col-span-5 lg:justify-self-end">{c.planNote}</p>
        </div>

        <ol className={cn("mt-12 grid grid-cols-1 gap-4 md:items-end", COLS[c.tiers.length])}>
          {c.tiers.map((tier, n) => {
            const i = n + offset;
            return (
            <li key={n}>
              <Reveal delay={n * 0.08}>
                <div className={cn("flex flex-col rounded-3xl p-7 lg:p-9", steps[i].box)}>
                  <span className={cn("font-mono text-xs tracking-wider", steps[i].muted)}>
                    {String(n + 1).padStart(2, "0")}
                  </span>
                  <h3
                    className={cn(
                      "mt-3 font-display text-3xl tracking-tight lg:text-4xl",
                      i === 2 ? "text-paper" : "text-ink",
                    )}
                  >
                    {tier.name}
                  </h3>
                  <p className={cn("mt-1 text-sm", i === 2 ? "text-paper/85" : "text-brand")}>{tier.how}</p>
                  <ul className={cn("mt-8 space-y-3 text-sm md:mt-auto md:pt-10", steps[i].muted)}>
                    {tier.perks.map((p) => (
                      <li key={p} className="flex gap-3">
                        <span className={cn("mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full", steps[i].dot)} aria-hidden />
                        <span className="leading-relaxed">{p}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            </li>
            );
          })}
        </ol>
      </section>

      {/* What already works */}
      {c.now.length > 0 && (
      <section className="container-bleed py-20 lg:py-28">
        <div className="eyebrow text-brand">{c.nowEyebrow}</div>
        <h2 className="mt-4 font-display text-4xl tracking-tight md:text-5xl">{c.nowTitle}</h2>

        <ul className="mt-10 divide-y divide-line border-y border-line">
          {c.now.map((item, i) => {
            const [before, ...rest] = item.body.split(CODE_TOKEN);
            const hasCode = rest.length > 0 && Boolean(p.now.promoCode);
            return (
              <li key={i}>
                <Reveal delay={i * 0.05}>
                  <div className="grid grid-cols-1 gap-4 py-7 sm:grid-cols-12 sm:items-center">
                    <h3 className="font-display text-2xl tracking-tight sm:col-span-4">{item.title}</h3>
                    <p className="flex flex-wrap items-center gap-2 leading-relaxed text-ink-muted pretty sm:col-span-5">
                      {before.trim()}
                      {hasCode && (
                        <span className="rounded-full border border-dashed border-brand/50 bg-paper px-3 py-0.5 font-mono text-sm font-medium tracking-wider text-brand">
                          {p.now.promoCode}
                        </span>
                      )}
                      {rest.join(" ").trim()}
                    </p>
                    <div className="sm:col-span-3 sm:flex sm:justify-end">
                      {item.cta && item.href && (
                        <CtaLink href={item.href} variant="quiet">
                          {isWhatsApp(item.href) && <MessageCircle className="h-4 w-4" aria-hidden />}
                          {item.cta}
                          {!isWhatsApp(item.href) && <ArrowUpRight className="h-4 w-4" aria-hidden />}
                        </CtaLink>
                      )}
                    </div>
                  </div>
                </Reveal>
              </li>
            );
          })}
        </ul>
      </section>
      )}
    </>
  );
}
