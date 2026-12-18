import { prisma } from "@/lib/db";
import { assetUrl } from "@/lib/assets";
import type { ProductDraft } from "@/components/admin/product-editor";

export const EMPTY_DRAFT: ProductDraft = {
  id: "",
  name: "",
  slug: "",
  category: "",
  price: null,
  comparePrice: null,
  size: "",
  badge: "",
  bundle: false,
  concerns: [],
  shortDescId: "",
  shortDescEn: "",
  descriptionId: "",
  descriptionEn: "",
  howtoId: "",
  howtoEn: "",
  ingredients: "",
  images: [],
  stock: null,
  isPublished: false,
  sortOrder: 0,
  optionNameId: "Varian",
  optionNameEn: "Variant",
  variants: [],
};

/** Raw row for the editor: image keys stay keys, so saving round-trips them unchanged. */
export async function getProductDraft(id: string): Promise<ProductDraft | null> {
  const row = await prisma.product.findUnique({
    where: { id },
    include: {
      concerns: { select: { concernSlug: true } },
      variants: { orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] },
    },
  });
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    category: row.categorySlug,
    price: row.price,
    comparePrice: row.comparePrice,
    size: row.size,
    badge: row.badge ?? "",
    bundle: row.bundle,
    concerns: row.concerns.map((c) => c.concernSlug),
    shortDescId: row.shortDescId,
    shortDescEn: row.shortDescEn,
    descriptionId: row.descriptionId,
    descriptionEn: row.descriptionEn,
    howtoId: row.howtoId,
    howtoEn: row.howtoEn,
    ingredients: row.ingredients,
    images: row.images.map((key) => ({ key, url: assetUrl(key) })),
    stock: row.stock,
    isPublished: row.isPublished,
    sortOrder: row.sortOrder,
    optionNameId: row.optionNameId,
    optionNameEn: row.optionNameEn,
    variants: row.variants.map((v) => ({
      id: v.id,
      name: v.name,
      image: v.image ? { key: v.image, url: assetUrl(v.image) } : null,
      price: v.price,
      comparePrice: v.comparePrice,
      stock: v.stock,
      isActive: v.isActive,
    })),
  };
}

export async function editorOptions() {
  const [categories, concerns] = await Promise.all([
    prisma.category.findMany({ orderBy: [{ sortOrder: "asc" }, { slug: "asc" }] }),
    prisma.concern.findMany({ orderBy: [{ sortOrder: "asc" }, { slug: "asc" }] }),
  ]);
  return {
    categories: categories.map((c) => ({ slug: c.slug, name: c.nameId })),
    concerns: concerns.map((c) => ({ slug: c.slug, name: c.nameId })),
  };
}
