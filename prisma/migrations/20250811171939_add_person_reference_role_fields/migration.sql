-- AlterTable
ALTER TABLE "PersonReference" ADD COLUMN     "role_de" TEXT,
ADD COLUMN     "role_en" TEXT,
ADD COLUMN     "sort_order" INTEGER;

-- CreateIndex
CREATE INDEX "PersonReference_sort_order_idx" ON "PersonReference"("sort_order");
