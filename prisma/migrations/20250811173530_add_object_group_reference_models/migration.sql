-- CreateTable
CREATE TABLE "ObjectGroupReference" (
    "id" SERIAL NOT NULL,
    "artworkId" INTEGER NOT NULL,
    "group_id" TEXT NOT NULL,
    "group_size" INTEGER NOT NULL,
    "referenced_ids" INTEGER[],
    "original_data" JSONB NOT NULL,

    CONSTRAINT "ObjectGroupReference_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ObjectGroupReference_artworkId_idx" ON "ObjectGroupReference"("artworkId");

-- CreateIndex
CREATE INDEX "ObjectGroupReference_group_size_idx" ON "ObjectGroupReference"("group_size");

-- CreateIndex
CREATE INDEX "ObjectGroupReference_group_id_idx" ON "ObjectGroupReference"("group_id");

-- AddForeignKey
ALTER TABLE "ObjectGroupReference" ADD CONSTRAINT "ObjectGroupReference_artworkId_fkey" FOREIGN KEY ("artworkId") REFERENCES "Artwork"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
