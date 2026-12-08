-- CreateEnum
CREATE TYPE "PromoType" AS ENUM ('FIXED', 'PERCENT');

-- AlterTable
ALTER TABLE "orders" ADD COLUMN     "discount" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "promo_code" TEXT;

-- CreateTable
CREATE TABLE "promo_codes" (
    "code" TEXT NOT NULL,
    "description" TEXT NOT NULL DEFAULT '',
    "type" "PromoType" NOT NULL,
    "value" INTEGER NOT NULL,
    "max_discount" INTEGER,
    "min_subtotal" INTEGER NOT NULL DEFAULT 0,
    "usage_limit" INTEGER,
    "used_count" INTEGER NOT NULL DEFAULT 0,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "starts_at" TIMESTAMP(3),
    "ends_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "promo_codes_pkey" PRIMARY KEY ("code")
);

-- AddForeignKey
ALTER TABLE "orders" ADD CONSTRAINT "orders_promo_code_fkey" FOREIGN KEY ("promo_code") REFERENCES "promo_codes"("code") ON DELETE SET NULL ON UPDATE CASCADE;


-- Seed: ONGR01, flat Rp15.000 off. Kept if it already exists so admin edits survive.
INSERT INTO "promo_codes" ("code", "description", "type", "value", "updated_at")
VALUES ('ONGR01', 'Potongan Rp15.000 untuk semua pesanan', 'FIXED', 15000, CURRENT_TIMESTAMP)
ON CONFLICT ("code") DO NOTHING;
