"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { Prisma, type ProductBadge } from "@prisma/client";
import { prisma } from "@/lib/db";
import { assertAdmin } from "@/lib/admin-guard";
import { storeImage, type UploadResult } from "@/lib/admin-images";

export type ProductSaveState = { ok: boolean; message: string; field?: string } | null;

const BADGES: ProductBadge[] = ["new", "best", "limited"];
const text = (f: FormData, k: string, max = 5000) => String(f.get(k) ?? "").trim().slice(0, max);
const intOrNull = (f: FormData, k: string) => {
  const s = String(f.get(k) ?? "").replace(/[^\d]/g, "");
  return s ? Number(s) : null;
};

type VariantInput = {
  id: string;
  name: string;
  image: string | null;
  price: number | null;
  comparePrice: number | null;
  stock: number | null;
  isActive: boolean;
};

const optInt = (v: unknown) =>
  typeof v === "number" && Number.isInteger(v) && v >= 0 && v <= 1_000_000_000 ? v : null;

/** Parses the editor's variants JSON; returns an error message instead when it is invalid. */
function parseVariants(raw: unknown, productPrice: number): VariantInput[] | string {
  let list: unknown;
  try {
    list = JSON.parse(String(raw ?? "[]"));
  } catch {
    return "Data varian tidak valid.";
  }
  if (!Array.isArray(list)) return "Data varian tidak valid.";
  if (list.length > 50) return "Maksimal 50 varian.";
  const seen = new Set<string>();
  const out: VariantInput[] = [];
  for (const [i, item] of list.entries()) {
    const v = (item ?? {}) as Record<string, unknown>;
    const name = typeof v.name === "string" ? v.name.trim().slice(0, 60) : "";
    const label = name || `#${i + 1}`;
    if (!name) return `Varian ${label}: nama wajib diisi.`;
    if (seen.has(name.toLowerCase())) return `Nama varian "${name}" dipakai dua kali.`;
    seen.add(name.toLowerCase());
    const price = optInt(v.price);
    const comparePrice = optInt(v.comparePrice);
    if (price !== null && price < 1000) return `Varian ${label}: harga minimal Rp1.000.`;
    if (comparePrice !== null && comparePrice <= (price ?? productPrice)) {
      return `Varian ${label}: harga coret harus lebih tinggi dari harga jual.`;
    }
    const image = typeof v.image === "string" && v.image && v.image.length < 300 ? v.image : null;
    out.push({
      id: typeof v.id === "string" ? v.id.slice(0, 64) : "",
      name,
      image,
      price,
      comparePrice,
      stock: optInt(v.stock),
      isActive: v.isActive !== false,
    });
  }
  return out;
}

function refreshShop(slugs: string[] = []) {
  revalidatePath("/admin/products");
  revalidatePath("/products");
  revalidatePath("/");
  for (const slug of slugs) revalidatePath(`/products/${slug}`);
}

export async function saveProduct(_prev: ProductSaveState, form: FormData): Promise<ProductSaveState> {
  await assertAdmin();

  const originalId = text(form, "originalId", 64);
  const name = text(form, "name", 160);
  const slug = text(form, "slug", 120).toLowerCase();
  const categorySlug = text(form, "category", 64);
  const price = intOrNull(form, "price");
  const comparePrice = intOrNull(form, "comparePrice");
  const stock = intOrNull(form, "stock");
  const badgeRaw = text(form, "badge", 16);
  const concerns = form.getAll("concerns").map(String);
  let images: string[] = [];
  try {
    images = (JSON.parse(String(form.get("images") ?? "[]")) as unknown[]).filter(
      (k): k is string => typeof k === "string" && k.length > 0 && k.length < 300,
    );
  } catch {
    /* handled below */
  }

  if (!name) return { ok: false, message: "Nama produk wajib diisi.", field: "name" };
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    return { ok: false, message: "Slug hanya huruf kecil, angka, dan tanda hubung.", field: "slug" };
  }
  if (!price || price < 1000) return { ok: false, message: "Harga minimal Rp1.000.", field: "price" };
  if (comparePrice !== null && comparePrice <= price) {
    return { ok: false, message: "Harga coret harus lebih tinggi dari harga jual.", field: "comparePrice" };
  }
  if (images.length === 0) return { ok: false, message: "Tambahkan minimal satu foto.", field: "images" };
  const variants = parseVariants(form.get("variants"), price);
  if (typeof variants === "string") return { ok: false, message: variants, field: "variants" };
  if (!(await prisma.category.findUnique({ where: { slug: categorySlug } }))) {
    return { ok: false, message: "Pilih kategori.", field: "category" };
  }
  const validConcerns = await prisma.concern.findMany({ where: { slug: { in: concerns } }, select: { slug: true } });

  const data = {
    name,
    slug,
    categorySlug,
    price,
    comparePrice,
    size: text(form, "size", 40),
    badge: BADGES.includes(badgeRaw as ProductBadge) ? (badgeRaw as ProductBadge) : null,
    bundle: form.get("bundle") === "on",
    shortDescId: text(form, "shortDescId", 300),
    shortDescEn: text(form, "shortDescEn", 300),
    descriptionId: text(form, "descriptionId"),
    descriptionEn: text(form, "descriptionEn"),
    howtoId: text(form, "howtoId"),
    howtoEn: text(form, "howtoEn"),
    ingredients: text(form, "ingredients"),
    images,
    stock,
    isPublished: form.get("isPublished") === "on",
    sortOrder: intOrNull(form, "sortOrder") ?? 0,
    optionNameId: text(form, "optionNameId", 30) || "Varian",
    optionNameEn: text(form, "optionNameEn", 30) || "Variant",
  };

  let previousSlug: string | undefined;
  try {
    await prisma.$transaction(async (tx) => {
      let id = originalId;
      if (id) {
        previousSlug = (await tx.product.findUniqueOrThrow({ where: { id }, select: { slug: true } })).slug;
        await tx.product.update({ where: { id }, data });
        await tx.productConcern.deleteMany({ where: { productId: id } });
      } else {
        id = `p-${randomUUID().slice(0, 8)}`;
        await tx.product.create({ data: { id, ...data } });
      }
      if (validConcerns.length) {
        await tx.productConcern.createMany({
          data: validConcerns.map((c) => ({ productId: id, concernSlug: c.slug })),
        });
      }

      // Variants: update the ones that belong to this product, create the rest, drop
      // the ones removed in the editor (past orders keep their own name snapshot).
      const existing = new Set(
        (await tx.productVariant.findMany({ where: { productId: id }, select: { id: true } })).map((v) => v.id),
      );
      const keep: string[] = [];
      for (const [sortOrder, v] of variants.entries()) {
        const fields = {
          name: v.name,
          image: v.image,
          price: v.price,
          comparePrice: v.comparePrice,
          stock: v.stock,
          isActive: v.isActive,
          sortOrder,
        };
        if (v.id && existing.has(v.id)) {
          await tx.productVariant.update({ where: { id: v.id }, data: fields });
          keep.push(v.id);
        } else {
          const vid = `v-${randomUUID().slice(0, 8)}`;
          await tx.productVariant.create({ data: { id: vid, productId: id, ...fields } });
          keep.push(vid);
        }
      }
      await tx.productVariant.deleteMany({ where: { productId: id, id: { notIn: keep } } });
    });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      return { ok: false, message: `Slug "${slug}" sudah dipakai produk lain.`, field: "slug" };
    }
    throw err;
  }

  refreshShop([slug, ...(previousSlug && previousSlug !== slug ? [previousSlug] : [])]);
  return { ok: true, message: `${name} tersimpan.` };
}

export async function setProductPublished(id: string, isPublished: boolean) {
  await assertAdmin();
  const p = await prisma.product.update({ where: { id }, data: { isPublished }, select: { slug: true } });
  refreshShop([p.slug]);
}

/** Past orders keep their own snapshot of the item, so deleting a product is safe for them. */
export async function deleteProduct(id: string) {
  await assertAdmin();
  const p = await prisma.product.delete({ where: { id }, select: { slug: true } });
  refreshShop([p.slug]);
}

// ----- Images ---------------------------------------------------------------------------

export async function uploadProductImage(form: FormData): Promise<UploadResult> {
  await assertAdmin();
  return storeImage(form.get("file"), "products");
}
