-- CreateTable
CREATE TABLE "MultimediaInternetVoc" (
    "id" INTEGER NOT NULL,
    "name_de" TEXT NOT NULL,

    CONSTRAINT "MultimediaInternetVoc_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MultimediaItem" (
    "id" SERIAL NOT NULL,
    "artworkId" INTEGER NOT NULL,
    "internetVocId" INTEGER,
    "referenced_id" INTEGER NOT NULL,
    "photo_credit" TEXT,
    "is_default" BOOLEAN NOT NULL,
    "extra_small_uri" TEXT,
    "small_uri" TEXT,
    "medium_uri" TEXT,
    "large_uri" TEXT,
    "extra_large_uri" TEXT,
    "last_modified" TIMESTAMP(3),
    "original_data" JSONB NOT NULL,

    CONSTRAINT "MultimediaItem_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "MultimediaItem_artworkId_idx" ON "MultimediaItem"("artworkId");

-- CreateIndex
CREATE INDEX "MultimediaItem_internetVocId_idx" ON "MultimediaItem"("internetVocId");

-- CreateIndex
CREATE INDEX "MultimediaItem_referenced_id_idx" ON "MultimediaItem"("referenced_id");

-- AddForeignKey
ALTER TABLE "MultimediaItem" ADD CONSTRAINT "MultimediaItem_artworkId_fkey" FOREIGN KEY ("artworkId") REFERENCES "Artwork"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MultimediaItem" ADD CONSTRAINT "MultimediaItem_internetVocId_fkey" FOREIGN KEY ("internetVocId") REFERENCES "MultimediaInternetVoc"("id") ON DELETE SET NULL ON UPDATE CASCADE;
