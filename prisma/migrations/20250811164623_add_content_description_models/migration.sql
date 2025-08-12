/*
  Warnings:

  - The primary key for the `Keyword` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `name` on the `Keyword` table. All the data in the column will be lost.
  - You are about to drop the `Movement` table. If the table is not empty, all the data it contains will be lost.
  - Added the required column `id` to the `Keyword` table without a default value. This is not possible if the table is not empty.
  - Added the required column `name_de` to the `Keyword` table without a default value. This is not possible if the table is not empty.
  - Added the required column `name_en` to the `Keyword` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Keyword" DROP CONSTRAINT "Keyword_pkey",
DROP COLUMN "name",
ADD COLUMN     "id" INTEGER NOT NULL,
ADD COLUMN     "name_de" TEXT NOT NULL,
ADD COLUMN     "name_en" TEXT NOT NULL,
ADD CONSTRAINT "Keyword_pkey" PRIMARY KEY ("id");

-- DropTable
DROP TABLE "Movement";

-- CreateTable
CREATE TABLE "ArtisticMovement" (
    "id" INTEGER NOT NULL,
    "name_en" TEXT NOT NULL,
    "name_de" TEXT NOT NULL,

    CONSTRAINT "ArtisticMovement_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Place" (
    "id" INTEGER NOT NULL,
    "name_en" TEXT NOT NULL,
    "name_de" TEXT NOT NULL,

    CONSTRAINT "Place_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ContentType" (
    "id" INTEGER NOT NULL,
    "name_en" TEXT,
    "name_de" TEXT NOT NULL,

    CONSTRAINT "ContentType_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ContentDescription" (
    "id" SERIAL NOT NULL,
    "artworkId" INTEGER NOT NULL,
    "artisticMovementId" INTEGER,
    "keywordId" INTEGER,
    "placeId" INTEGER,
    "contentTypeId" INTEGER,
    "person_text" TEXT,
    "original_data" JSONB NOT NULL,

    CONSTRAINT "ContentDescription_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ContentDescription_artworkId_idx" ON "ContentDescription"("artworkId");

-- CreateIndex
CREATE INDEX "ContentDescription_artisticMovementId_idx" ON "ContentDescription"("artisticMovementId");

-- CreateIndex
CREATE INDEX "ContentDescription_keywordId_idx" ON "ContentDescription"("keywordId");

-- CreateIndex
CREATE INDEX "ContentDescription_placeId_idx" ON "ContentDescription"("placeId");

-- CreateIndex
CREATE INDEX "ContentDescription_contentTypeId_idx" ON "ContentDescription"("contentTypeId");

-- AddForeignKey
ALTER TABLE "ContentDescription" ADD CONSTRAINT "ContentDescription_artworkId_fkey" FOREIGN KEY ("artworkId") REFERENCES "Artwork"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ContentDescription" ADD CONSTRAINT "ContentDescription_artisticMovementId_fkey" FOREIGN KEY ("artisticMovementId") REFERENCES "ArtisticMovement"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ContentDescription" ADD CONSTRAINT "ContentDescription_keywordId_fkey" FOREIGN KEY ("keywordId") REFERENCES "Keyword"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ContentDescription" ADD CONSTRAINT "ContentDescription_placeId_fkey" FOREIGN KEY ("placeId") REFERENCES "Place"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ContentDescription" ADD CONSTRAINT "ContentDescription_contentTypeId_fkey" FOREIGN KEY ("contentTypeId") REFERENCES "ContentType"("id") ON DELETE SET NULL ON UPDATE CASCADE;
