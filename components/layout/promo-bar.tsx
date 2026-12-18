"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Pause, Play } from "lucide-react";
import { useLocale } from "@/lib/locale-provider";
import { cn } from "@/lib/utils";
import type { PromoMessage } from "@/lib/site-chrome";

const INTERVAL = 2000;

/**
 * One message at a time, sliding up to the next every 2 seconds at every width.
 * Pauses while hovered or focused, while the tab is hidden, and via the pause button
 * (WCAG 2.2.2). With reduced motion the messages cross-fade instead of moving.
 * Messages come from Pengaturan → Promo bar; a single message just sits still.
 */
export function PromoBar({ messages }: { messages: PromoMessage[] }) {
  const { locale } = useLocale();
  const id = locale === "id";
  const items = messages.map((m) => ({
    text: (id ? m.id : m.en) || m.id,
    href: m.href,
  }));
  const rotates = items.length > 1;
  const [index, setIndex] = useState(0);
  const [held, setHeld] = useState(false); // hover / keyboard focus
  const [stopped, setStopped] = useState(false); // pause button
  const [hidden, setHidden] = useState(false); // background tab

  useEffect(() => {
    const onVis = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  useEffect(() => {
    if (!rotates || held || stopped || hidden) return;
    const t = window.setTimeout(
      () => setIndex((i) => (i + 1) % items.length),
      INTERVAL,
    );
    return () => window.clearTimeout(t);
  }, [index, held, stopped, hidden, items.length, rotates]);

  const prev = (index - 1 + items.length) % items.length;

  return (
    <div
      role="region"
      aria-roledescription={
        id ? "pengumuman bergilir" : "rotating announcements"
      }
      aria-label="Promo"
      className="bg-brand text-paper text-[13px] leading-none"
      onMouseEnter={() => setHeld(true)}
      onMouseLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={() => setHeld(false)}
    >
      <div className="container-bleed h-9 flex items-center gap-3">
        {/* Position dots: which message is showing, and that the strip moves */}
        <div
          className="hidden sm:flex w-16 shrink-0 items-center gap-1.5"
          aria-hidden
        >
          {rotates &&
            items.map((_, i) => (
              <span
                key={i}
                className={cn(
                  "h-1 rounded-full bg-paper transition-all duration-500 ease-out-quart",
                  i === index ? "w-4 opacity-90" : "w-1 opacity-40",
                )}
              />
            ))}
        </div>

        <div
          className="relative h-full min-w-0 flex-1 overflow-hidden"
          aria-live="off"
        >
          {items.map((m, i) => {
            const role =
              i === index ? "current" : i === prev ? "leaving" : "waiting";
            return (
              <p
                key={i}
                aria-hidden={role !== "current"}
                className={cn(
                  "absolute inset-0 flex items-center justify-center text-center",
                  // Only the two messages in play animate; the waiting one jumps back below unseen.
                  role !== "waiting" &&
                    "transition-[transform,opacity] duration-500 ease-out-quart motion-reduce:transition-opacity",
                  role === "current" && "translate-y-0 opacity-100",
                  role === "leaving" &&
                    "-translate-y-full opacity-0 motion-reduce:translate-y-0",
                  role === "waiting" &&
                    "translate-y-full opacity-0 motion-reduce:translate-y-0",
                )}
              >
                {m.href ? (
                  <PromoLink
                    href={m.href}
                    tabIndex={role === "current" ? undefined : -1}
                  >
                    {m.text}
                  </PromoLink>
                ) : (
                  <span className="truncate">{m.text}</span>
                )}
              </p>
            );
          })}
        </div>

        <div className="flex w-16 shrink-0 justify-end max-sm:w-auto">
          {rotates && (
            <button
              type="button"
              onClick={() => setStopped((s) => !s)}
              aria-label={
                stopped
                  ? id
                    ? "Putar pengumuman"
                    : "Play announcements"
                  : id
                    ? "Jeda pengumuman"
                    : "Pause announcements"
              }
              className="tap inline-flex h-7 w-7 items-center justify-center rounded-full text-paper/60 transition-colors hover:bg-paper/10 hover:text-paper"
            >
              {stopped ? (
                <Play className="h-3 w-3" aria-hidden />
              ) : (
                <Pause className="h-3 w-3" aria-hidden />
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/** Paths on this site use client navigation; outside links open in a new tab. */
function PromoLink({
  href,
  tabIndex,
  children,
}: {
  href: string;
  tabIndex?: number;
  children: React.ReactNode;
}) {
  const cls =
    "truncate underline decoration-paper/40 underline-offset-[3px] transition-colors hover:decoration-paper";
  return href.startsWith("/") ? (
    <Link href={href} tabIndex={tabIndex} className={cls}>
      {children}
    </Link>
  ) : (
    <a
      href={href}
      target="_blank"
      rel="noreferrer noopener"
      tabIndex={tabIndex}
      className={cls}
    >
      {children}
    </a>
  );
}
