// Shipping options shared by the checkout UI and the server action that prices the order.
export const SHIPPING = {
  reg: { fee: 12_000, label: { id: "Regular (1–3 hari)", en: "Regular (1–3 days)" } },
  next: { fee: 25_000, label: { id: "Next-day (1 hari)", en: "Next-day (1 day)" } },
} as const;

export type ShippingKey = keyof typeof SHIPPING;

export const PAYMENT_OPTIONS = ["VA", "EWALLET", "QRIS", "COD"] as const;
export type PaymentOption = (typeof PAYMENT_OPTIONS)[number];
