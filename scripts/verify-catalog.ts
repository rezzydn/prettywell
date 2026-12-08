/** Prints the catalog as the app sees it (via the same Prisma queries as lib/catalog.ts). */
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

async function main() {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  const prisma = new PrismaClient({ adapter: new PrismaPg(pool) });
  try {
    const products = await prisma.product.findMany({
      orderBy: { sortOrder: "asc" },
      include: { concerns: { select: { concernSlug: true } } },
    });
    for (const p of products) {
      const concerns = p.concerns.map((c) => c.concernSlug).join(",");
      console.log(
        `${p.sortOrder.toString().padStart(2)} ${p.id.padEnd(4)} ${p.slug.padEnd(28)} ` +
          `${String(p.price).padStart(7)} ${p.categorySlug.padEnd(12)} [${concerns}]`,
      );
    }
    const [categories, concerns, banners] = await Promise.all([
      prisma.category.count(),
      prisma.concern.count(),
      prisma.banner.count({ where: { isActive: true } }),
    ]);
    console.log(
      `products=${products.length} categories=${categories} concerns=${concerns} activeBanners=${banners}`,
    );
  } finally {
    await prisma.$disconnect();
    await pool.end();
  }
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
