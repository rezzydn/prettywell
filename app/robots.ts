import type { MetadataRoute } from "next";
import { siteOrigin } from "@/lib/seo";

/** Shop pages are open to search engines; studio, accounts, cart and order pages are not. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/api/", "/account", "/cart", "/checkout", "/order/", "/track", "/newsletter/", "/careers/apply"],
      },
    ],
    sitemap: `${siteOrigin()}/sitemap.xml`,
    host: siteOrigin(),
  };
}
