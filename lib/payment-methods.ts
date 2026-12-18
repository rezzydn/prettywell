import type { PaymentOption } from "@/lib/shipping";

export type PaymentMethodInfo = {
  key: PaymentOption;
  title: string;
  desc: { id: string; en: string };
  /** Asset keys (see assetUrl) with alt text. */
  logos: { src: string; alt: string }[];
  more?: number;
};

// Logos shown per method; the hosted Xendit page offers the full channel list
// (lib/xendit.ts PAYMENT_CHANNELS), so "more" counts the ones without a logo here.
export const PAYMENT_METHODS: PaymentMethodInfo[] = [
  {
    key: "VA",
    title: "Virtual account",
    desc: { id: "Transfer lewat m-banking atau ATM", en: "Transfer from mobile banking or an ATM" },
    logos: [
      { src: "payments/bca.svg", alt: "BCA" },
      { src: "payments/mandiri.svg", alt: "Mandiri" },
      { src: "payments/bni.svg", alt: "BNI" },
      { src: "payments/bri.svg", alt: "BRI" },
    ],
    more: 3,
  },
  {
    key: "EWALLET",
    title: "E-wallet",
    desc: { id: "Bayar langsung dari aplikasi e-wallet", en: "Pay straight from your e-wallet app" },
    logos: [
      { src: "payments/ovo.svg", alt: "OVO" },
      { src: "payments/dana.svg", alt: "DANA" },
      { src: "payments/linkaja.svg", alt: "LinkAja" },
    ],
    more: 2,
  },
  {
    key: "QRIS",
    title: "QRIS",
    desc: { id: "Scan dari aplikasi bank atau e-wallet apa pun", en: "Scan with any banking or e-wallet app" },
    logos: [{ src: "payments/qris.svg", alt: "QRIS" }],
  },
  {
    key: "COD",
    title: "COD",
    desc: { id: "Bayar tunai ke kurir saat paket tiba", en: "Pay the courier in cash on delivery" },
    logos: [],
  },
];

export const paymentMethod = (key: PaymentOption) => PAYMENT_METHODS.find((m) => m.key === key)!;
