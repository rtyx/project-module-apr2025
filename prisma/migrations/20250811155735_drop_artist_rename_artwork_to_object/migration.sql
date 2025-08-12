-- Drop the artist table (no foreign key relationships found)
DROP TABLE IF EXISTS "Artist";

-- Rename artwork table to object
ALTER TABLE "Artwork" RENAME TO "Object";

-- Update all foreign key references from artworkId to objectId
-- PersonReference table
ALTER TABLE "PersonReference" RENAME COLUMN "artworkId" TO "objectId";
ALTER TABLE "PersonReference" DROP CONSTRAINT IF EXISTS "PersonReference_artworkId_fkey";
ALTER TABLE "PersonReference" ADD CONSTRAINT "PersonReference_objectId_fkey" FOREIGN KEY ("objectId") REFERENCES "Object"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- ObjectReference table
ALTER TABLE "ObjectReference" RENAME COLUMN "artworkId" TO "objectId";
ALTER TABLE "ObjectReference" DROP CONSTRAINT IF EXISTS "ObjectReference_artworkId_fkey";
ALTER TABLE "ObjectReference" ADD CONSTRAINT "ObjectReference_objectId_fkey" FOREIGN KEY ("objectId") REFERENCES "Object"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- ObjectGroupReference table
ALTER TABLE "ObjectGroupReference" RENAME COLUMN "artworkId" TO "objectId";
ALTER TABLE "ObjectGroupReference" DROP CONSTRAINT IF EXISTS "ObjectGroupReference_artworkId_fkey";
ALTER TABLE "ObjectGroupReference" ADD CONSTRAINT "ObjectGroupReference_objectId_fkey" FOREIGN KEY ("objectId") REFERENCES "Object"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- CurrentLocationReference table
ALTER TABLE "CurrentLocationReference" RENAME COLUMN "artworkId" TO "objectId";
ALTER TABLE "CurrentLocationReference" DROP CONSTRAINT IF EXISTS "CurrentLocationReference_artworkId_fkey";
ALTER TABLE "CurrentLocationReference" ADD CONSTRAINT "CurrentLocationReference_objectId_fkey" FOREIGN KEY ("objectId") REFERENCES "Object"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- OwnershipStatusReference table
ALTER TABLE "OwnershipStatusReference" RENAME COLUMN "artworkId" TO "objectId";
ALTER TABLE "OwnershipStatusReference" DROP CONSTRAINT IF EXISTS "OwnershipStatusReference_artworkId_fkey";
ALTER TABLE "OwnershipStatusReference" ADD CONSTRAINT "OwnershipStatusReference_objectId_fkey" FOREIGN KEY ("objectId") REFERENCES "Object"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- OwnershipEntry table
ALTER TABLE "OwnershipEntry" RENAME COLUMN "artworkId" TO "objectId";
ALTER TABLE "OwnershipEntry" DROP CONSTRAINT IF EXISTS "OwnershipEntry_artworkId_fkey";
ALTER TABLE "OwnershipEntry" ADD CONSTRAINT "OwnershipEntry_objectId_fkey" FOREIGN KEY ("objectId") REFERENCES "Object"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- OnlineCollectionReference table
ALTER TABLE "OnlineCollectionReference" RENAME COLUMN "artworkId" TO "objectId";
ALTER TABLE "OnlineCollectionReference" DROP CONSTRAINT IF EXISTS "OnlineCollectionReference_artworkId_fkey";
ALTER TABLE "OnlineCollectionReference" ADD CONSTRAINT "OnlineCollectionReference_objectId_fkey" FOREIGN KEY ("objectId") REFERENCES "Object"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- MultimediaObjectReference table
ALTER TABLE "MultimediaObjectReference" RENAME COLUMN "artworkId" TO "objectId";
ALTER TABLE "MultimediaObjectReference" DROP CONSTRAINT IF EXISTS "MultimediaObjectReference_artworkId_fkey";
ALTER TABLE "MultimediaObjectReference" ADD CONSTRAINT "MultimediaObjectReference_objectId_fkey" FOREIGN KEY ("objectId") REFERENCES "Object"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- ContentDescription table
ALTER TABLE "ContentDescription" RENAME COLUMN "artworkId" TO "objectId";
ALTER TABLE "ContentDescription" DROP CONSTRAINT IF EXISTS "ContentDescription_artworkId_fkey";
ALTER TABLE "ContentDescription" ADD CONSTRAINT "ContentDescription_objectId_fkey" FOREIGN KEY ("objectId") REFERENCES "Object"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- MultimediaItem table
ALTER TABLE "MultimediaItem" RENAME COLUMN "artworkId" TO "objectId";
ALTER TABLE "MultimediaItem" DROP CONSTRAINT IF EXISTS "MultimediaItem_artworkId_fkey";
ALTER TABLE "MultimediaItem" ADD CONSTRAINT "MultimediaItem_objectId_fkey" FOREIGN KEY ("objectId") REFERENCES "Object"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Note: Category and Systematic tables don't have foreign key constraints to Artwork/Object
-- They are referenced by the Object table through categoryId and systematicId fields
-- No constraint changes needed for these tables
