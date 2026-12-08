"use client";

import { ChevronDown } from "lucide-react";
import { useLocale } from "@/lib/locale-provider";
import { Dropdown, DropdownContent, DropdownItem, DropdownTrigger } from "@/components/ui/dropdown";

export function LocaleSwitcher({ subtle = false }: { subtle?: boolean }) {
  const { locale, setLocale, t } = useLocale();
  return (
    <Dropdown>
      <DropdownTrigger
        className={
          "inline-flex h-11 items-center gap-1.5 px-1.5 text-eyebrow uppercase " +
          (subtle ? "text-ink-soft hover:text-ink" : "text-paper/70 hover:text-paper") +
          " transition-colors"
        }
        aria-label="Switch language"
      >
        <span>{locale === "id" ? "ID" : "EN"}</span>
        <ChevronDown className="h-3 w-3" />
      </DropdownTrigger>
      <DropdownContent align="end">
        <DropdownItem onClick={() => setLocale("id")}>{t.common.idLang}</DropdownItem>
        <DropdownItem onClick={() => setLocale("en")}>{t.common.enLang}</DropdownItem>
      </DropdownContent>
    </Dropdown>
  );
}
