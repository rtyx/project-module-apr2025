-- AlterTable
ALTER TABLE "Artwork" ADD COLUMN     "systematic_id" INTEGER;

-- AlterTable
ALTER TABLE "Category" ALTER COLUMN "nameDe" DROP DEFAULT,
ALTER COLUMN "nameDePl" DROP DEFAULT,
ALTER COLUMN "nameEn" DROP DEFAULT,
ALTER COLUMN "nameEnPl" DROP DEFAULT,
ALTER COLUMN "nodeId" DROP DEFAULT;

-- CreateTable
CREATE TABLE "Systematic" (
    "id" SERIAL NOT NULL,
    "nodeId" INTEGER NOT NULL,
    "nameEn" TEXT NOT NULL,
    "nameDe" TEXT NOT NULL,

    CONSTRAINT "Systematic_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Systematic_nodeId_key" ON "Systematic"("nodeId");

-- AddForeignKey
ALTER TABLE "Artwork" ADD CONSTRAINT "Artwork_systematic_id_fkey" FOREIGN KEY ("systematic_id") REFERENCES "Systematic"("id") ON DELETE SET NULL ON UPDATE CASCADE;
