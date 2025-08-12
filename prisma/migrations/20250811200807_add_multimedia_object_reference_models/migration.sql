-- CreateTable
CREATE TABLE "MultimediaObjectReference" (
    "id" SERIAL NOT NULL,
    "artworkId" INTEGER NOT NULL,
    "referenced_id" INTEGER NOT NULL,
    "mul_object_id" TEXT,
    "mul_online_boo" TEXT,
    "reference_type" TEXT NOT NULL,
    "has_thumbnails" BOOLEAN NOT NULL DEFAULT false,
    "thumbnail_count" INTEGER NOT NULL DEFAULT 0,
    "is_default" BOOLEAN NOT NULL DEFAULT false,
    "extra_small_uri" TEXT,
    "small_uri" TEXT,
    "medium_uri" TEXT,
    "large_uri" TEXT,
    "extra_large_uri" TEXT,
    "last_modified" TIMESTAMP(3),
    "original_data" JSONB NOT NULL,

    CONSTRAINT "MultimediaObjectReference_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "MultimediaObjectReference_artworkId_idx" ON "MultimediaObjectReference"("artworkId");

-- CreateIndex
CREATE INDEX "MultimediaObjectReference_referenced_id_idx" ON "MultimediaObjectReference"("referenced_id");

-- CreateIndex
CREATE INDEX "MultimediaObjectReference_reference_type_idx" ON "MultimediaObjectReference"("reference_type");

-- CreateIndex
CREATE INDEX "MultimediaObjectReference_has_thumbnails_idx" ON "MultimediaObjectReference"("has_thumbnails");

-- CreateIndex
CREATE INDEX "MultimediaObjectReference_mul_object_id_idx" ON "MultimediaObjectReference"("mul_object_id");

-- AddForeignKey
ALTER TABLE "MultimediaObjectReference" ADD CONSTRAINT "MultimediaObjectReference_artworkId_fkey" FOREIGN KEY ("artworkId") REFERENCES "Artwork"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
