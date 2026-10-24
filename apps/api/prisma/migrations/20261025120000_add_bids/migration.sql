-- CreateEnum
CREATE TYPE "PaymentStatus" AS ENUM ('CREATED', 'PAID', 'FAILED');

-- DropIndex
DROP INDEX "businesses_city_id_category_id_claimed_at_idx";

-- AlterTable
ALTER TABLE "businesses" DROP COLUMN "claimed_at";

-- CreateTable
CREATE TABLE "payments" (
    "id" SERIAL NOT NULL,
    "business_id" INTEGER NOT NULL,
    "amount" INTEGER NOT NULL,
    "razorpay_order_id" TEXT NOT NULL,
    "razorpay_payment_id" TEXT,
    "status" "PaymentStatus" NOT NULL DEFAULT 'CREATED',
    "paid_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "payments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "top_bidders" (
    "business_id" INTEGER NOT NULL,
    "city_id" INTEGER NOT NULL,
    "category_id" INTEGER NOT NULL,
    "amount" INTEGER NOT NULL,
    "last_paid_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "top_bidders_pkey" PRIMARY KEY ("business_id")
);

-- CreateIndex
CREATE UNIQUE INDEX "payments_razorpay_order_id_key" ON "payments"("razorpay_order_id");

-- CreateIndex
CREATE UNIQUE INDEX "payments_razorpay_payment_id_key" ON "payments"("razorpay_payment_id");

-- CreateIndex
CREATE INDEX "payments_business_id_idx" ON "payments"("business_id");

-- CreateIndex
CREATE INDEX "top_bidders_city_id_category_id_amount_last_paid_at_idx" ON "top_bidders"("city_id", "category_id", "amount" DESC, "last_paid_at");

-- CreateIndex
CREATE INDEX "top_bidders_city_id_amount_last_paid_at_idx" ON "top_bidders"("city_id", "amount" DESC, "last_paid_at");

-- AddForeignKey
ALTER TABLE "payments" ADD CONSTRAINT "payments_business_id_fkey" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "top_bidders" ADD CONSTRAINT "top_bidders_business_id_fkey" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

