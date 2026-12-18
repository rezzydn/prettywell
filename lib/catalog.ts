import { cache } from "react";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { assetUrl } from "@/lib/assets";
import type { Banner, Category, Concern, Product } from "@/lib/data";

// ----- Row → domain mappers -------------------------------------------------------------

const productInclude = {
  concerns: { select: { concernSlug: true }, orderBy: { concern: { sortOrder: "asc" } } },
  variants: { where: { isActive: true }, orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] },
} satisfies Prisma.ProductInclude;

type ProductRow = Prisma.ProductGetPayload<{ include: typeof productInclude }>;

export function toProduct(row: ProductRow): Product {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    category: row.categorySlug,
    concerns: row.concerns.map((c) => c.concernSlug),
    price: row.price,
    comparePrice: row.comparePrice ?? undefined,
    size: row.size,
    rating: row.rating,
    reviewCount: row.reviewCount,
    badge: row.badge ?? undefined,
    bundle: row.bundle,
    shortDesc: { id: row.shortDescId, en: row.shortDescEn },
    description: { id: row.descriptionId, en: row.descriptionEn },
    ingredients: row.ingredients,
    howto: { id: row.howtoId, en: row.howtoEn },
    images: row.images.map(assetUrl),
    stock: row.stock,
    isPublished: row.isPublished,
    optionName: { id: row.optionNameId, en: row.optionNameEn },
    variants: row.variants.map((v) => ({
      id: v.id,
      name: v.name,
      image: v.image ? assetUrl(v.image) : undefined,
      price: v.price ?? undefined,
      comparePrice: v.comparePrice ?? undefined,
      stock: v.stock,
    })),
  };
}

export function toCategory(row: Prisma.CategoryGetPayload<object>): Category {
  return {
    slug: row.slug,
    name: { id: row.nameId, en: row.nameEn },
    tagline: { id: row.taglineId, en: row.taglineEn },
    cover: assetUrl(row.cover),
  };
}

export function toConcern(row: Prisma.ConcernGetPayload<object>): Concern {
  return {
    slug: row.slug,
    name: { id: row.nameId, en: row.nameEn },
    short: { id: row.shortId, en: row.shortEn },
    icon: row.icon,
  };
}

export function toBanner(row: Prisma.BannerGetPayload<object>): Banner {
  return {
    id: row.id,
    eyebrow: { id: row.eyebrowId, en: row.eyebrowEn },
    title: { id: row.titleId, en: row.titleEn },
    body: { id: row.bodyId, en: row.bodyEn },
    image: assetUrl(row.image),
    cta: { id: row.ctaId, en: row.ctaEn },
    ctaHref: row.ctaHref,
  };
}

// ----- Queries ---------------------------------------------------------------------------
// Wrapped in React `cache` so layout + page + generateMetadata share one query per request.

export type ProductSort = "popular" | "newest" | "priceAsc" | "priceDesc";

export type ProductFilter = {
  category?: string;
  concern?: string;
  bundle?: boolean;
  sort?: ProductSort;
  /** Include unpublished products (admin only). */
  includeUnpublished?: boolean;
};

function productOrderBy(sort: ProductSort | undefined): Prisma.ProductOrderByWithRelationInput[] {
  switch (sort) {
    case "priceAsc":
      return [{ price: "asc" }, { sortOrder: "asc" }];
    case "priceDesc":
      return [{ price: "desc" }, { sortOrder: "asc" }];
    case "popular":
      return [{ reviewCount: "desc" }, { sortOrder: "asc" }];
    case "newest":
      return [{ createdAt: "desc" }, { sortOrder: "asc" }];
    default:
      return [{ sortOrder: "asc" }, { id: "asc" }];
  }
}

export const listProducts = cache(async (filter: ProductFilter = {}): Promise<Product[]> => {
  const where: Prisma.ProductWhereInput = {
    ...(filter.includeUnpublished ? {} : { isPublished: true }),
    ...(filter.category ? { categorySlug: filter.category } : {}),
    ...(filter.concern ? { concerns: { some: { concernSlug: filter.concern } } } : {}),
    ...(filter.bundle !== undefined ? { bundle: filter.bundle } : {}),
  };
  const rows = await prisma.product.findMany({
    where,
    include: productInclude,
    orderBy: productOrderBy(filter.sort),
  });
  return rows.map(toProduct);
});

export const getProductBySlug = cache(async (slug: string): Promise<Product | null> => {
  const row = await prisma.product.findFirst({
    where: { slug, isPublished: true },
    include: productInclude,
  });
  return row ? toProduct(row) : null;
});

export async function getRelatedProducts(product: Product, count = 4): Promise<Product[]> {
  const rows = await prisma.product.findMany({
    where: {
      isPublished: true,
      id: { not: product.id },
      OR: [
        { categorySlug: product.category },
        { concerns: { some: { concernSlug: { in: product.concerns } } } },
      ],
    },
    include: productInclude,
    orderBy: [{ sortOrder: "asc" }],
    take: count,
  });
  return rows.map(toProduct);
}

/**
 * Categories in display order. The shop passes nothing and gets only categories with at
 * least one published product, so a new category stays hidden until its first product
 * goes live. Admin screens pass `true` to see every category.
 */
export const listCategories = cache(async (includeEmpty = false): Promise<Category[]> => {
  const rows = await prisma.category.findMany({
    where: includeEmpty ? undefined : { products: { some: { isPublished: true } } },
    orderBy: [{ sortOrder: "asc" }, { slug: "asc" }],
  });
  return rows.map(toCategory);
});

export const listConcerns = cache(async (): Promise<Concern[]> => {
  const rows = await prisma.concern.findMany({ orderBy: [{ sortOrder: "asc" }, { slug: "asc" }] });
  return rows.map(toConcern);
});

export const listBanners = cache(async (): Promise<Banner[]> => {
  const rows = await prisma.banner.findMany({
    where: { isActive: true },
    orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
  });
  return rows.map(toBanner);
});
