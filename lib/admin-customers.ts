import { prisma } from "@/lib/db";
import type { MemberTier } from "@prisma/client";
import { canFulfill } from "@/lib/admin-orders";
import { getMembershipRules } from "@/lib/customer-auth";
import { tierFor } from "@/lib/membership";

/**
 * Customers for the studio: one row per email address, from checkout orders and from
 * customer accounts (emails are stored lower-case). Accounts add their tier.
 *
 * A "purchase" is an order that counts as a sale: paid online, or COD. Name, phone and city
 * come from the customer's latest order.
 */

export type CustomerRow = {
  email: string;
  name: string;
  phone: string;
  city: string;
  purchases: number;
  spend: number;
  /** Orders that never turned into a sale (unpaid, expired, cancelled). */
  otherOrders: number;
  firstPurchaseAt: Date | null;
  lastOrderAt: Date | null;
  lastOrderNumber: string | null;
  /** Set when this email has a customer account. */
  account: { id: string; tier: MemberTier; innerCircle: boolean; verified: boolean; createdAt: Date } | null;
};

export const CUSTOMER_TABS = [
  { key: "buyers", label: "Pembeli" },
  { key: "repeat", label: "Belanja lagi" },
  { key: "members", label: "Member" },
  { key: "unpaid", label: "Belum pernah bayar" },
  { key: "all", label: "Semua" },
] as const;
export type CustomerTab = (typeof CUSTOMER_TABS)[number]["key"];
export const isCustomerTab = (v: unknown): v is CustomerTab => CUSTOMER_TABS.some((t) => t.key === v);

export const CUSTOMER_SORTS = [
  { key: "recent", label: "Order terakhir" },
  { key: "spend", label: "Belanja terbanyak" },
] as const;
export type CustomerSort = (typeof CUSTOMER_SORTS)[number]["key"];
export const isCustomerSort = (v: unknown): v is CustomerSort => CUSTOMER_SORTS.some((s) => s.key === v);

export const inTab = (c: CustomerRow, tab: CustomerTab) => {
  switch (tab) {
    case "all":
      return true;
    case "buyers":
      return c.purchases > 0;
    case "repeat":
      return c.purchases > 1;
    case "members":
      return c.account !== null;
    case "unpaid":
      return c.purchases === 0 && c.account === null;
  }
};

/** All customers, newest order first. Fine for thousands of orders; move to SQL grouping beyond that. */
export async function listCustomers(): Promise<CustomerRow[]> {
  const [orders, accounts, rules] = await Promise.all([
    prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        number: true, email: true, name: true, phone: true, city: true, total: true,
        status: true, paymentMethod: true, createdAt: true, customerId: true,
      },
    }),
    // Accounts come after the migration; before it, the list is built from orders alone.
    prisma.customer
      .findMany({ select: { id: true, email: true, name: true, phone: true, innerCircle: true, emailVerifiedAt: true, createdAt: true } })
      .catch(() => []),
    getMembershipRules(),
  ]);

  const map = new Map<string, CustomerRow>();
  for (const o of orders) {
    const email = o.email.trim().toLowerCase();
    let c = map.get(email);
    if (!c) {
      // First hit is the latest order (sorted desc), so it supplies the contact details.
      c = {
        email, name: o.name, phone: o.phone, city: o.city,
        purchases: 0, spend: 0, otherOrders: 0, firstPurchaseAt: null,
        lastOrderAt: o.createdAt, lastOrderNumber: o.number, account: null,
      };
      map.set(email, c);
    }
    if (canFulfill(o)) {
      c.purchases += 1;
      c.spend += o.total;
      c.firstPurchaseAt = o.createdAt; // keeps moving back to the oldest
    } else {
      c.otherOrders += 1;
    }
  }

  // Accounts: tier counts orders placed while signed in, plus same-email guest orders once confirmed.
  for (const a of accounts) {
    const purchases = orders.filter(
      (o) => canFulfill(o) && (o.customerId === a.id || (a.emailVerifiedAt && o.email.toLowerCase() === a.email)),
    ).length;
    const account = {
      id: a.id,
      tier: tierFor(purchases, a.innerCircle, rules),
      innerCircle: a.innerCircle,
      verified: !!a.emailVerifiedAt,
      createdAt: a.createdAt,
    };
    const row = map.get(a.email);
    if (row) row.account = account;
    else
      map.set(a.email, {
        email: a.email, name: a.name, phone: a.phone, city: "", purchases: 0, spend: 0, otherOrders: 0,
        firstPurchaseAt: null, lastOrderAt: null, lastOrderNumber: null, account,
      });
  }
  return [...map.values()];
}

export function filterCustomers(all: CustomerRow[], tab: CustomerTab, q: string, sort: CustomerSort) {
  const needle = q.toLowerCase();
  const digits = q.replace(/\D/g, "").replace(/^62/, "").replace(/^0/, "");
  const rows = all.filter((c) => {
    if (!inTab(c, tab)) return false;
    if (!needle) return true;
    return (
      c.name.toLowerCase().includes(needle) ||
      c.email.includes(needle) ||
      c.city.toLowerCase().includes(needle) ||
      (digits.length >= 4 && c.phone.replace(/\D/g, "").includes(digits))
    );
  });
  const last = (c: CustomerRow) => (c.lastOrderAt ?? c.account?.createdAt ?? new Date(0)).getTime();
  rows.sort(sort === "spend" ? (a, b) => b.spend - a.spend || last(b) - last(a) : (a, b) => last(b) - last(a));
  return rows;
}
