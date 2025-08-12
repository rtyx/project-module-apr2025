-- CreateTable
CREATE TABLE "ObjectReference" (
    "id" SERIAL NOT NULL,
    "artworkId" INTEGER NOT NULL,
    "referenced_id" INTEGER NOT NULL,
    "reference_type" TEXT NOT NULL,
    "title_en" TEXT,
    "title_de" TEXT,
    "link_label_en" TEXT,
    "link_label_de" TEXT,
    "has_thumbnails" BOOLEAN NOT NULL DEFAULT false,
    "thumbnail_count" INTEGER NOT NULL DEFAULT 0,
    "original_data" JSONB NOT NULL,

    CONSTRAINT "ObjectReference_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ObjectReference_artworkId_idx" ON "ObjectReference"("artworkId");

-- CreateIndex
CREATE INDEX "ObjectReference_referenced_id_idx" ON "ObjectReference"("referenced_id");

-- CreateIndex
CREATE INDEX "ObjectReference_reference_type_idx" ON "ObjectReference"("reference_type");

-- CreateIndex
CREATE INDEX "ObjectReference_has_thumbnails_idx" ON "ObjectReference"("has_thumbnails");

-- AddForeignKey
ALTER TABLE "ObjectReference" ADD CONSTRAINT "ObjectReference_artworkId_fkey" FOREIGN KEY ("artworkId") REFERENCES "Artwork"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
