-- AlterTable
ALTER TABLE "products" ADD COLUMN     "option_name_en" TEXT NOT NULL DEFAULT 'Variant',
ADD COLUMN     "option_name_id" TEXT NOT NULL DEFAULT 'Varian';

-- AlterTable
ALTER TABLE "order_items" ADD COLUMN     "variant_id" TEXT,
ADD COLUMN     "variant_name" TEXT;

-- CreateTable
CREATE TABLE "product_variants" (
    "id" TEXT NOT NULL,
    "product_id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "image" TEXT,
    "price" INTEGER,
    "compare_price" INTEGER,
    "stock" INTEGER,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "product_variants_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "product_variants_product_id_sort_order_idx" ON "product_variants"("product_id", "sort_order");

-- AddForeignKey
ALTER TABLE "product_variants" ADD CONSTRAINT "product_variants_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "order_items" ADD CONSTRAINT "order_items_variant_id_fkey" FOREIGN KEY ("variant_id") REFERENCES "product_variants"("id") ON DELETE SET NULL ON UPDATE CASCADE;


-- Lipscreen shades (from the Shopee listing). Photos and per-shade stock are set in
-- /admin/products; until then each shade uses the product photo and is untracked.
UPDATE "products" SET "option_name_id" = 'Warna', "option_name_en" = 'Shade' WHERE "id" = 'p14';

INSERT INTO "product_variants" ("id", "product_id", "name", "sort_order", "updated_at")
SELECT v.id, 'p14', v.name, v.sort_order, CURRENT_TIMESTAMP
FROM (VALUES
  ('v-p14-01', '01 Science', 0),
  ('v-p14-02', '02 Art', 1),
  ('v-p14-03', '03 Social', 2),
  ('v-p14-04', '04 Math', 3)
) AS v(id, name, sort_order)
WHERE EXISTS (SELECT 1 FROM "products" WHERE "id" = 'p14')
ON CONFLICT ("id") DO NOTHING;
