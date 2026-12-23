import type { Metadata } from "next";
import { SHARE_IMAGE, SITE_DESCRIPTION, SITE_NAME, siteOrigin } from "@/lib/seo";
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
  description: SITE_DESCRIPTION,
  metadataBase: new URL(siteOrigin()),
  // "./" = each page's own address without query strings, so filtered or tracked links count as one page.
  alternates: { canonical: "./" },
  openGraph: {
    title: "Prettywell · Skincare untuk pelajar",
    description: "Formulasi efektif, harga ramah pelajar.",
    type: "website",
    siteName: SITE_NAME,
    locale: "id_ID",
    images: [SHARE_IMAGE],
  },
  twitter: { card: "summary_large_image", images: [SHARE_IMAGE.url] },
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
