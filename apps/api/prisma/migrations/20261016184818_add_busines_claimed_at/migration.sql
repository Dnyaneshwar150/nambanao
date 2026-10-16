-- DropIndex
DROP INDEX "businesses_city_id_category_id_idx";

-- AlterTable
ALTER TABLE "businesses" ADD COLUMN     "claimed_at" TIMESTAMP(3);

-- CreateIndex
CREATE INDEX "businesses_city_id_category_id_claimed_at_idx" ON "businesses"("city_id", "category_id", "claimed_at");
