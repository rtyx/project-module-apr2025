-- AlterTable
ALTER TABLE "MultimediaItem" ADD COLUMN     "isMainImage" BOOLEAN NOT NULL DEFAULT false;

-- CreateIndex
CREATE INDEX "MultimediaItem_isMainImage_idx" ON "MultimediaItem"("isMainImage");
