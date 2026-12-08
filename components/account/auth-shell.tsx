"use client";

import Link from "next/link";
import { useLocale } from "@/lib/locale-provider";
import { assetUrl } from "@/lib/assets";

export function AuthShell({
  title,
  subtitle,
  children,
  bottom,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  bottom: React.ReactNode;
}) {
  const { t, locale } = useLocale();
  return (
    <section className="grid grid-cols-1 lg:grid-cols-2 min-h-[80vh]">
      {/* Left: editorial side, mirrors the home hero (cream paper + sage halo + bottle) */}
      <div className="relative hidden lg:flex bg-paper paper-grain overflow-hidden border-r border-line">
        {/* Halo */}
        <div
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-[55%] h-[90vh] w-[90vh] max-h-[820px] max-w-[820px] rounded-full"
          style={{
            background:
              "radial-gradient(closest-side, oklch(86% 0.13 140 / 0.6), oklch(86% 0.13 140 / 0.2) 55%, oklch(86% 0.13 140 / 0) 78%)",
          }}
        />

        {/* Bottle, zoomed in and tilted for editorial drama */}
        <div
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-1/2 z-[1] w-[110%] max-w-[760px] aspect-square"
          style={{
            transform:
              "translate(-50%, -50%) rotate(-12deg) scale(1.12)",
            transformOrigin: "50% 50%",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={assetUrl("hero/feel-alive-hero.png")}
            alt=""
            className="w-full h-full object-contain drop-shadow-[0_44px_70px_rgba(20,12,30,0.25)] select-none"
            draggable={false}
          />
        </div>

        {/* Foreground content */}
        <div className="relative z-[2] h-full w-full flex flex-col justify-between p-12">
          <Link href="/" className="inline-flex items-center" aria-label="Prettywell home">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={assetUrl("logo/pwlogo.png")}
              alt="Prettywell"
              className="h-10 w-auto select-none"
              draggable={false}
            />
          </Link>
          <div className="max-w-md">
            <div className="eyebrow text-brand">{t.account.welcome}</div>
            <p className="mt-3 font-display text-2xl xl:text-3xl leading-tight balance text-ink">
              {locale === "id"
                ? "Ritualmu, alamat tersimpan, dan poin di setiap pembelian. Semua di satu tempat."
                : "Your ritual, saved addresses, and points on every purchase. All in one place."}
            </p>
          </div>
        </div>
      </div>

      {/* Right: form */}
      <div className="flex items-center justify-center px-5 py-16 sm:px-10 lg:px-14">
        <div className="w-full max-w-sm">
          <h1 className="font-display text-3xl md:text-4xl tracking-tight">{title}</h1>
          <p className="mt-2 text-ink-muted">{subtitle}</p>

          <div className="mt-10">{children}</div>

          <div className="mt-8 text-sm text-ink-muted">{bottom}</div>
        </div>
      </div>
    </section>
  );
}
