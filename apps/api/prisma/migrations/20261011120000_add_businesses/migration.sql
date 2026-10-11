-- CreateTable
CREATE TABLE "businesses" (
    "id" SERIAL NOT NULL,
    "city_id" INTEGER NOT NULL,
    "category_id" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "address_line" TEXT NOT NULL,
    "locality" TEXT NOT NULL,
    "pincode" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "description" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "businesses_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "businesses_city_id_category_id_idx" ON "businesses"("city_id", "category_id");

-- AddForeignKey
ALTER TABLE "businesses" ADD CONSTRAINT "businesses_city_id_category_id_fkey" FOREIGN KEY ("city_id", "category_id") REFERENCES "city_categories"("city_id", "category_id") ON DELETE RESTRICT ON UPDATE CASCADE;
