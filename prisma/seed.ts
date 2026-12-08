/**
 * Seeds the catalog from prisma/seed-data.ts (the original static /products data).
 * Idempotent: safe to re-run; rows are upserted by primary key and product↔concern links
 * are replaced per product, so editing seed-data.ts and re-seeding converges the DB.
 *
 *   npm run db:migrate   # apply prisma/migrations
 *   npm run db:seed      # load catalog + stores
 */
import { PrismaClient, type ProductBadge } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { stores } from "../lib/data";
import { seedBanners, seedCategories, seedConcerns, seedProducts } from "./seed-data";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter: new PrismaPg(pool) });

/** Writes a small health object to the `uploads` bucket when S3 credentials are configured. */
async function seedStorageHealth() {
  const { AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, AWS_ENDPOINT_URL_S3, AWS_REGION } = process.env;
  if (!AWS_ACCESS_KEY_ID || !AWS_SECRET_ACCESS_KEY || !AWS_ENDPOINT_URL_S3 || !AWS_REGION) {
    return "skipped (no S3 credentials)";
  }
  const s3 = new S3Client({
    region: AWS_REGION,
    endpoint: AWS_ENDPOINT_URL_S3,
    credentials: { accessKeyId: AWS_ACCESS_KEY_ID, secretAccessKey: AWS_SECRET_ACCESS_KEY },
    forcePathStyle: true,
  });
  const key = "health/prettywell.txt";
  try {
    await s3.send(
      new PutObjectCommand({
        Bucket: "uploads",
        Key: key,
        Body: `prettywell neon object-storage ok ${new Date().toISOString()}`,
        ContentType: "text/plain; charset=utf-8",
      }),
      { abortSignal: AbortSignal.timeout(15_000) },
    );
    return `uploads/${key}`;
  } catch (err) {
    // Storage is optional for the catalog seed: report and carry on.
    return `failed (${err instanceof Error ? err.message : String(err)})`;
  } finally {
    s3.destroy();
  }
}

function assertReferences() {
  const categorySlugs = new Set(seedCategories.map((c) => c.slug));
  const concernSlugs = new Set(seedConcerns.map((c) => c.slug));
  const slugs = new Set<string>();
  for (const p of seedProducts) {
    if (!categorySlugs.has(p.category)) {
      throw new Error(`Product ${p.id} references unknown category "${p.category}"`);
    }
    for (const c of p.concerns) {
      if (!concernSlugs.has(c)) throw new Error(`Product ${p.id} references unknown concern "${c}"`);
    }
    if (slugs.has(p.slug)) throw new Error(`Duplicate product slug "${p.slug}"`);
    slugs.add(p.slug);
  }
}

async function main() {
  assertReferences();

  await prisma.$transaction(
    async (tx) => {
      for (const [i, c] of seedCategories.entries()) {
        const data = {
          nameId: c.name.id,
          nameEn: c.name.en,
          taglineId: c.tagline.id,
          taglineEn: c.tagline.en,
          cover: c.cover,
          sortOrder: i,
        };
        await tx.category.upsert({ where: { slug: c.slug }, create: { slug: c.slug, ...data }, update: data });
      }

      for (const [i, c] of seedConcerns.entries()) {
        const data = {
          nameId: c.name.id,
          nameEn: c.name.en,
          shortId: c.short.id,
          shortEn: c.short.en,
          icon: c.icon,
          sortOrder: i,
        };
        await tx.concern.upsert({ where: { slug: c.slug }, create: { slug: c.slug, ...data }, update: data });
      }

      for (const [i, p] of seedProducts.entries()) {
        const data = {
          slug: p.slug,
          name: p.name,
          categorySlug: p.category,
          price: p.price,
          comparePrice: p.comparePrice ?? null,
          size: p.size,
          rating: p.rating,
          reviewCount: p.reviewCount,
          badge: (p.badge ?? null) as ProductBadge | null,
          bundle: p.bundle ?? false,
          shortDescId: p.shortDesc.id,
          shortDescEn: p.shortDesc.en,
          descriptionId: p.description.id,
          descriptionEn: p.description.en,
          ingredients: p.ingredients,
          howtoId: p.howto.id,
          howtoEn: p.howto.en,
          images: p.images,
          isPublished: true,
          sortOrder: i,
        };
        await tx.product.upsert({ where: { id: p.id }, create: { id: p.id, ...data }, update: data });

        await tx.productConcern.deleteMany({ where: { productId: p.id } });
        await tx.productConcern.createMany({
          data: p.concerns.map((concernSlug) => ({ productId: p.id, concernSlug })),
        });
      }

      for (const [i, b] of seedBanners.entries()) {
        const data = {
          eyebrowId: b.eyebrow.id,
          eyebrowEn: b.eyebrow.en,
          titleId: b.title.id,
          titleEn: b.title.en,
          bodyId: b.body.id,
          bodyEn: b.body.en,
          image: b.image,
          ctaId: b.cta.id,
          ctaEn: b.cta.en,
          ctaHref: b.ctaHref,
          isActive: true,
          sortOrder: i,
        };
        await tx.banner.upsert({ where: { id: b.id }, create: { id: b.id, ...data }, update: data });
      }

      // Stores have no natural key in the seed, so replace them wholesale.
      await tx.store.deleteMany();
      await tx.store.createMany({ data: stores });

      await tx.inventoryTick.upsert({
        where: { id: 1 },
        create: { id: 1, count: seedProducts.length, note: "catalog seeded" },
        update: { count: seedProducts.length, note: "catalog reseeded" },
      });
    },
    { timeout: 60_000 },
  );

  const [categories, concerns, products, links, banners, storeCount] = await Promise.all([
    prisma.category.count(),
    prisma.concern.count(),
    prisma.product.count(),
    prisma.productConcern.count(),
    prisma.banner.count(),
    prisma.store.count(),
  ]);
  console.log(
    `Seeded: ${categories} categories, ${concerns} concerns, ${products} products ` +
      `(${links} concern links), ${banners} banners, ${storeCount} stores`,
  );
  console.log(`Storage health object: ${await seedStorageHealth()}`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
