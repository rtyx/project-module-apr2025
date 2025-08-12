-- CreateTable
CREATE TABLE "OnlineCollectionReference" (
    "id" SERIAL NOT NULL,
    "artworkId" INTEGER NOT NULL,
    "referenced_id" INTEGER NOT NULL,
    "module_text" TEXT NOT NULL,
    "total_size" INTEGER NOT NULL,
    "original_data" JSONB NOT NULL,

    CONSTRAINT "OnlineCollectionReference_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "OnlineCollectionReference_artworkId_idx" ON "OnlineCollectionReference"("artworkId");

-- CreateIndex
CREATE INDEX "OnlineCollectionReference_referenced_id_idx" ON "OnlineCollectionReference"("referenced_id");

-- CreateIndex
CREATE INDEX "OnlineCollectionReference_module_text_idx" ON "OnlineCollectionReference"("module_text");

-- AddForeignKey
ALTER TABLE "OnlineCollectionReference" ADD CONSTRAINT "OnlineCollectionReference_artworkId_fkey" FOREIGN KEY ("artworkId") REFERENCES "Artwork"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
