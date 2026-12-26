// Public host for R2 image assets (see lib/assets.ts), allowed for next/image.
const assetsUrl = process.env.NEXT_PUBLIC_ASSETS_URL ? new URL(process.env.NEXT_PUBLIC_ASSETS_URL) : null;

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  experimental: {
    serverComponentsExternalPackages: ["pg", "@prisma/client", "@prisma/adapter-pg"],
    // Admin product photos (up to 5 MB) are uploaded through a server action.
    serverActions: { bodySizeLimit: "6mb" },
  },
  // CeraMON 50mL and 10mL were merged into one product with a size picker.
  async redirects() {
    return [
      { source: "/products/ceramon-50ml", destination: "/products/ceramon", permanent: true },
      { source: "/products/ceramon-10ml", destination: "/products/ceramon", permanent: true },
    ];
  },
  images: {
    // Serve images as-is: Next 14's optimizer (/_next/image) has unpatched advisories,
    // fixed only in 15.5+. Re-enable after that upgrade.
    unoptimized: true,
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "plus.unsplash.com" },
      ...(assetsUrl
        ? [
            {
              protocol: /** @type {"https" | "http"} */ (assetsUrl.protocol.replace(":", "")),
              hostname: assetsUrl.hostname,
              pathname: `${assetsUrl.pathname.replace(/\/+$/, "")}/**`,
            },
          ]
        : []),
    ],
  },
};

export default nextConfig;
