-- CreateTable
CREATE TABLE "Person" (
    "id" INTEGER NOT NULL,
    "name_en" TEXT NOT NULL,
    "name_de" TEXT NOT NULL,
    "date_en" TEXT,
    "date_de" TEXT,

    CONSTRAINT "Person_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PersonReference" (
    "id" SERIAL NOT NULL,
    "artworkId" INTEGER NOT NULL,
    "personId" INTEGER NOT NULL,
    "referenced_id" INTEGER NOT NULL,
    "original_data" JSONB NOT NULL,

    CONSTRAINT "PersonReference_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Person_name_en_idx" ON "Person"("name_en");

-- CreateIndex
CREATE INDEX "Person_name_de_idx" ON "Person"("name_de");

-- CreateIndex
CREATE INDEX "PersonReference_artworkId_idx" ON "PersonReference"("artworkId");

-- CreateIndex
CREATE INDEX "PersonReference_personId_idx" ON "PersonReference"("personId");

-- CreateIndex
CREATE INDEX "PersonReference_referenced_id_idx" ON "PersonReference"("referenced_id");

-- AddForeignKey
ALTER TABLE "PersonReference" ADD CONSTRAINT "PersonReference_artworkId_fkey" FOREIGN KEY ("artworkId") REFERENCES "Artwork"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PersonReference" ADD CONSTRAINT "PersonReference_personId_fkey" FOREIGN KEY ("personId") REFERENCES "Person"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
