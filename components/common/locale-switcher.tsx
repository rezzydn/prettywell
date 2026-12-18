"use client";

import { useId } from "react";
import { Check, ChevronDown } from "lucide-react";
import { useLocale } from "@/lib/locale-provider";
import type { Locale } from "@/lib/i18n";
import { Dropdown, DropdownContent, DropdownItem, DropdownTrigger } from "@/components/ui/dropdown";
import { cn } from "@/lib/utils";

/** Inline SVG flags: emoji flags don't render on Windows. Decorative; the label carries the meaning. */
function Flag({ locale, className }: { locale: Locale; className?: string }) {
  const uid = useId().replace(/:/g, "");
  const box = cn("inline-block h-3.5 w-5 shrink-0 overflow-hidden rounded-[2px] ring-1 ring-ink/10", className);
  if (locale === "id") {
    return (
      <svg viewBox="0 0 3 2" className={box} aria-hidden preserveAspectRatio="none">
        <rect width="3" height="1" fill="#CE1126" />
        <rect y="1" width="3" height="1" fill="#FFFFFF" />
      </svg>
    );
  }
  // United Kingdom
  return (
    <svg viewBox="0 0 60 30" className={box} aria-hidden preserveAspectRatio="xMidYMid slice">
      <clipPath id={`${uid}t`}>
        <path d="M30,15 h30 v15 z v15 h-30 z h-30 v-15 z v-15 h30 z" />
      </clipPath>
      <path d="M0,0 v30 h60 v-30 z" fill="#012169" />
      <path d="M0,0 L60,30 M60,0 L0,30" stroke="#FFFFFF" strokeWidth="6" />
      <path d="M0,0 L60,30 M60,0 L0,30" clipPath={`url(#${uid}t)`} stroke="#C8102E" strokeWidth="4" />
      <path d="M30,0 v30 M0,15 h60" stroke="#FFFFFF" strokeWidth="10" />
      <path d="M30,0 v30 M0,15 h60" stroke="#C8102E" strokeWidth="6" />
    </svg>
  );
}

export function LocaleSwitcher({ subtle = false }: { subtle?: boolean }) {
  const { locale, setLocale, t } = useLocale();
  const options: { value: Locale; label: string }[] = [
    { value: "id", label: t.common.idLang },
    { value: "en", label: t.common.enLang },
  ];
  return (
    <Dropdown>
      <DropdownTrigger
        className={
          "inline-flex h-11 items-center gap-1.5 px-1.5 text-eyebrow uppercase " +
          (subtle ? "text-ink-soft hover:text-ink" : "text-paper/70 hover:text-paper") +
          " transition-colors"
        }
        aria-label={locale === "id" ? "Ganti bahasa (Bahasa Indonesia)" : "Switch language (English)"}
      >
        <Flag locale={locale} />
        <span>{locale === "id" ? "ID" : "EN"}</span>
        <ChevronDown className="h-3 w-3" aria-hidden />
      </DropdownTrigger>
      <DropdownContent align="end">
        {options.map((o) => (
          <DropdownItem key={o.value} onClick={() => setLocale(o.value)} className="gap-3 pr-3">
            <Flag locale={o.value} />
            <span className="flex-1">{o.label}</span>
            <Check
              className={cn("h-3.5 w-3.5 text-brand", o.value !== locale && "invisible")}
              aria-hidden
            />
          </DropdownItem>
        ))}
      </DropdownContent>
    </Dropdown>
  );
}
