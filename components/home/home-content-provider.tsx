"use client";

import { createContext, useCallback, useContext } from "react";
import type { HomeContent, L } from "@/lib/home-content";
import { HOME_DEFAULTS } from "@/lib/home-content";
import { useLocale } from "@/lib/locale-provider";

const HomeContentContext = createContext<HomeContent>(HOME_DEFAULTS);

export function HomeContentProvider({ value, children }: { value: HomeContent; children: React.ReactNode }) {
  return <HomeContentContext.Provider value={value}>{children}</HomeContentContext.Provider>;
}

/** Editable homepage copy plus `l()`, which picks the current locale from a bilingual field. */
export function useHomeContent() {
  const content = useContext(HomeContentContext);
  const { locale } = useLocale();
  const l = useCallback((v: L) => v[locale], [locale]);
  return { content, l };
}
