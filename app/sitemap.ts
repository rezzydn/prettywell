import type { MetadataRoute } from "next";
import { prisma } from "@/lib/db";
import { siteOrigin } from "@/lib/seo";

// Rebuilt at most hourly; new products and jobs show up without a deploy.
export const revalidate = 3600;

const PAGES: { path: string; priority: number; changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"] }[] = [
  { path: "/", priority: 1, changeFrequency: "daily" },
  { path: "/products", priority: 0.9, changeFrequency: "daily" },
  { path: "/membership", priority: 0.6, changeFrequency: "monthly" },
  { path: "/about", priority: 0.5, changeFrequency: "monthly" },
  { path: "/vision", priority: 0.4, changeFrequency: "monthly" },
  { path: "/stores", priority: 0.5, changeFrequency: "monthly" },
  { path: "/contact", priority: 0.5, changeFrequency: "monthly" },
  { path: "/distributor", priority: 0.4, changeFrequency: "monthly" },
  { path: "/careers", priority: 0.4, changeFrequency: "weekly" },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = siteOrigin();
  // If the database is unreachable the static pages are still listed.
  const [products, jobs] = await Promise.all([
    prisma.product.findMany({ where: { isPublished: true }, select: { slug: true, updatedAt: true }, orderBy: { sortOrder: "asc" } }).catch(() => []),
    prisma.job.findMany({ where: { isOpen: true }, select: { slug: true, updatedAt: true } }).catch(() => []),
  ]);
  return [
    ...PAGES.map((p) => ({ url: `${origin}${p.path === "/" ? "" : p.path}`, priority: p.priority, changeFrequency: p.changeFrequency })),
    ...products.map((p) => ({ url: `${origin}/products/${p.slug}`, lastModified: p.updatedAt, priority: 0.8, changeFrequency: "weekly" as const })),
    ...jobs.map((j) => ({ url: `${origin}/careers/${j.slug}`, lastModified: j.updatedAt, priority: 0.3, changeFrequency: "weekly" as const })),
  ];
}
