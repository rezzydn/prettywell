"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export { lineKey, VARIANT_SEP } from "@/lib/cart-key";

export type CartLine = {
  /** Line key (see lineKey); also what the server re-prices. */
  id: string;
  slug: string;
  name: string;
  price: number;
  image: string;
  qty: number;
  size?: string;
  /** Chosen variant, e.g. "02 Art". */
  variantName?: string;
};

type CartState = {
  lines: CartLine[];
  /** Promo code the shopper entered; validated and priced on the server. */
  promoCode: string | null;
  setPromo: (code: string | null) => void;
  open: boolean;
  setOpen: (v: boolean) => void;
  add: (line: Omit<CartLine, "qty">, qty?: number) => void;
  setQty: (id: string, qty: number) => void;
  remove: (id: string) => void;
  clear: () => void;
  count: () => number;
  subtotal: () => number;
};

export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      lines: [],
      promoCode: null,
      setPromo: (code) => set({ promoCode: code }),
      open: false,
      setOpen: (v) => set({ open: v }),
      add: (line, qty = 1) =>
        set((s) => {
          const existing = s.lines.find((l) => l.id === line.id);
          if (existing) {
            return {
              lines: s.lines.map((l) => (l.id === line.id ? { ...l, qty: l.qty + qty } : l)),
              open: true,
            };
          }
          return { lines: [...s.lines, { ...line, qty }], open: true };
        }),
      setQty: (id, qty) =>
        set((s) => ({
          lines: qty <= 0 ? s.lines.filter((l) => l.id !== id) : s.lines.map((l) => (l.id === id ? { ...l, qty } : l)),
        })),
      remove: (id) => set((s) => ({ lines: s.lines.filter((l) => l.id !== id) })),
      clear: () => set({ lines: [], promoCode: null }),
      count: () => get().lines.reduce((n, l) => n + l.qty, 0),
      subtotal: () => get().lines.reduce((n, l) => n + l.qty * l.price, 0),
    }),
    {
      name: "pw.cart",
      partialize: (s) => ({ lines: s.lines, promoCode: s.promoCode }),
    },
  ),
);
