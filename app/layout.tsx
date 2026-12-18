import type { Metadata } from "next";
import { configuredOrigin } from "@/lib/site-url";
import { Fraunces, Inter } from "next/font/google";
import "../styles/globals.css";

import { LocaleProvider } from "@/lib/locale-provider";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
  axes: ["opsz", "SOFT", "WONK"],
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Prettywell · Skincare untuk pelajar",
    template: "%s · Prettywell",
  },
  description:
    "Skincare lokal Indonesia untuk pelajar. Formulasi efektif, harga ramah uang jajan, diracik di Kediri.",
  metadataBase: new URL(configuredOrigin() ?? "https://prettywell.shop"),
  openGraph: {
    title: "Prettywell · Skincare untuk pelajar",
    description: "Formulasi efektif, harga ramah pelajar.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={`${fraunces.variable} ${inter.variable}`}>
      <body className="min-h-dvh bg-paper text-ink antialiased">
        <LocaleProvider>{children}</LocaleProvider>
      </body>
    </html>
  );
}
