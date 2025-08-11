/*
  Migration to add category relations and restructure Category table
  This migration will:
  1. Add category_id to Artwork table
  2. Restructure Category table with new fields
  3. Handle existing data by providing default values
*/

-- Step 1: Add new columns to Category table with default values
ALTER TABLE "Category" ADD COLUMN "id" SERIAL;
ALTER TABLE "Category" ADD COLUMN "nameDe" TEXT DEFAULT 'Unknown';
ALTER TABLE "Category" ADD COLUMN "nameDePl" TEXT DEFAULT 'Unknown';
ALTER TABLE "Category" ADD COLUMN "nameEn" TEXT DEFAULT 'Unknown';
ALTER TABLE "Category" ADD COLUMN "nameEnPl" TEXT DEFAULT 'Unknown';
ALTER TABLE "Category" ADD COLUMN "nodeId" INTEGER DEFAULT 0;

-- Step 2: Set default values for existing records
UPDATE "Category" SET 
  "nameDe" = "name",
  "nameDePl" = "name",
  "nameEn" = "name",
  "nameEnPl" = "name",
  "nodeId" = 0;

-- Step 3: Make columns NOT NULL after setting defaults
ALTER TABLE "Category" ALTER COLUMN "nameDe" SET NOT NULL;
ALTER TABLE "Category" ALTER COLUMN "nameDePl" SET NOT NULL;
ALTER TABLE "Category" ALTER COLUMN "nameEn" SET NOT NULL;
ALTER TABLE "Category" ALTER COLUMN "nameEnPl" SET NOT NULL;
ALTER TABLE "Category" ALTER COLUMN "nodeId" SET NOT NULL;

-- Step 4: Add category_id to Artwork table
ALTER TABLE "Artwork" ADD COLUMN "category_id" INTEGER;

-- Step 5: Drop old primary key and set new one
ALTER TABLE "Category" DROP CONSTRAINT "Category_pkey";
ALTER TABLE "Category" DROP COLUMN "name";
ALTER TABLE "Category" ADD CONSTRAINT "Category_pkey" PRIMARY KEY ("id");

-- Step 6: Create unique index on nodeId
CREATE UNIQUE INDEX "Category_nodeId_key" ON "Category"("nodeId");

-- Step 7: Add foreign key constraint
ALTER TABLE "Artwork" ADD CONSTRAINT "Artwork_category_id_fkey" 
  FOREIGN KEY ("category_id") REFERENCES "Category"("id") ON DELETE SET NULL ON UPDATE CASCADE;
