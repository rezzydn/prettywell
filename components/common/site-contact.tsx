"use client";

import { createContext, useContext } from "react";
import { CONTACT_DEFAULTS, type SiteContact } from "@/lib/site-chrome";

const Ctx = createContext<SiteContact>(CONTACT_DEFAULTS);

/** Set once in the shop layout from Pengaturan → Kontak toko. */
export function SiteContactProvider({ value, children }: { value: SiteContact; children: React.ReactNode }) {
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useSiteContact = () => useContext(Ctx);
