-- CreateTable
CREATE TABLE "CurrentLocation" (
    "id" INTEGER NOT NULL,
    "name_en" TEXT,
    "name_de" TEXT,

    CONSTRAINT "CurrentLocation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CurrentLocationReference" (
    "id" SERIAL NOT NULL,
    "artworkId" INTEGER NOT NULL,
    "locationId" INTEGER,
    "location_voc" TEXT NOT NULL,
    "location_text_en" TEXT,
    "location_text_de" TEXT,
    "original_data" JSONB NOT NULL,

    CONSTRAINT "CurrentLocationReference_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "CurrentLocationReference_artworkId_idx" ON "CurrentLocationReference"("artworkId");

-- CreateIndex
CREATE INDEX "CurrentLocationReference_locationId_idx" ON "CurrentLocationReference"("locationId");

-- CreateIndex
CREATE INDEX "CurrentLocationReference_location_voc_idx" ON "CurrentLocationReference"("location_voc");

-- AddForeignKey
ALTER TABLE "CurrentLocationReference" ADD CONSTRAINT "CurrentLocationReference_artworkId_fkey" FOREIGN KEY ("artworkId") REFERENCES "Artwork"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CurrentLocationReference" ADD CONSTRAINT "CurrentLocationReference_locationId_fkey" FOREIGN KEY ("locationId") REFERENCES "CurrentLocation"("id") ON DELETE SET NULL ON UPDATE CASCADE;
