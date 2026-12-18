-- CreateEnum
CREATE TYPE "Fulfillment" AS ENUM ('UNFULFILLED', 'PACKED', 'SHIPPED', 'DELIVERED');

-- AlterTable
ALTER TABLE "orders" ADD COLUMN     "courier" TEXT,
ADD COLUMN     "delivered_at" TIMESTAMP(3),
ADD COLUMN     "fulfillment" "Fulfillment" NOT NULL DEFAULT 'UNFULFILLED',
ADD COLUMN     "packed_at" TIMESTAMP(3),
ADD COLUMN     "shipped_at" TIMESTAMP(3),
ADD COLUMN     "tracking_number" TEXT;

-- CreateIndex
CREATE INDEX "orders_fulfillment_created_at_idx" ON "orders"("fulfillment", "created_at");

