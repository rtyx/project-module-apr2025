-- CreateTable
CREATE TABLE "OwnershipStatusCategory" (
    "id" INTEGER NOT NULL,
    "name_en" TEXT,
    "name_de" TEXT NOT NULL,

    CONSTRAINT "OwnershipStatusCategory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "OwnershipStatusReference" (
    "id" SERIAL NOT NULL,
    "artworkId" INTEGER NOT NULL,
    "statusCategoryId" INTEGER NOT NULL,
    "original_data" JSONB NOT NULL,

    CONSTRAINT "OwnershipStatusReference_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "OwnershipEntry" (
    "id" SERIAL NOT NULL,
    "artworkId" INTEGER NOT NULL,
    "provenance_text" TEXT NOT NULL,
    "source_text" TEXT,
    "sort_order" INTEGER NOT NULL,
    "original_data" JSONB NOT NULL,

    CONSTRAINT "OwnershipEntry_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "OwnershipStatusReference_artworkId_idx" ON "OwnershipStatusReference"("artworkId");

-- CreateIndex
CREATE INDEX "OwnershipStatusReference_statusCategoryId_idx" ON "OwnershipStatusReference"("statusCategoryId");

-- CreateIndex
CREATE INDEX "OwnershipEntry_artworkId_idx" ON "OwnershipEntry"("artworkId");

-- CreateIndex
CREATE INDEX "OwnershipEntry_sort_order_idx" ON "OwnershipEntry"("sort_order");

-- AddForeignKey
ALTER TABLE "OwnershipStatusReference" ADD CONSTRAINT "OwnershipStatusReference_artworkId_fkey" FOREIGN KEY ("artworkId") REFERENCES "Artwork"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OwnershipStatusReference" ADD CONSTRAINT "OwnershipStatusReference_statusCategoryId_fkey" FOREIGN KEY ("statusCategoryId") REFERENCES "OwnershipStatusCategory"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OwnershipEntry" ADD CONSTRAINT "OwnershipEntry_artworkId_fkey" FOREIGN KEY ("artworkId") REFERENCES "Artwork"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
