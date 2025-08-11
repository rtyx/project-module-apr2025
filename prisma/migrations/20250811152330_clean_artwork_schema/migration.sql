/*
  Warnings:

  - You are about to drop the column `acquisitionYear` on the `Artwork` table. All the data in the column will be lost.
  - You are about to drop the column `alternativeTitles` on the `Artwork` table. All the data in the column will be lost.
  - You are about to drop the column `category` on the `Artwork` table. All the data in the column will be lost.
  - You are about to drop the column `checked` on the `Artwork` table. All the data in the column will be lost.
  - You are about to drop the column `credit` on the `Artwork` table. All the data in the column will be lost.
  - You are about to drop the column `date` on the `Artwork` table. All the data in the column will be lost.
  - You are about to drop the column `dateFrom` on the `Artwork` table. All the data in the column will be lost.
  - You are about to drop the column `dimensions` on the `Artwork` table. All the data in the column will be lost.
  - You are about to drop the column `duration` on the `Artwork` table. All the data in the column will be lost.
  - You are about to drop the column `edition` on the `Artwork` table. All the data in the column will be lost.
  - You are about to drop the column `editionNr` on the `Artwork` table. All the data in the column will be lost.
  - You are about to drop the column `hasImageInS3` on the `Artwork` table. All the data in the column will be lost.
  - You are about to drop the column `imageUrl` on the `Artwork` table. All the data in the column will be lost.
  - You are about to drop the column `inventoryKey` on the `Artwork` table. All the data in the column will be lost.
  - You are about to drop the column `keywords` on the `Artwork` table. All the data in the column will be lost.
  - You are about to drop the column `movements` on the `Artwork` table. All the data in the column will be lost.
  - You are about to drop the column `multimediaReference` on the `Artwork` table. All the data in the column will be lost.
  - You are about to drop the column `persons` on the `Artwork` table. All the data in the column will be lost.
  - You are about to drop the column `personsDisplay` on the `Artwork` table. All the data in the column will be lost.
  - You are about to drop the column `place` on the `Artwork` table. All the data in the column will be lost.
  - You are about to drop the column `systematics` on the `Artwork` table. All the data in the column will be lost.
  - You are about to drop the column `technique` on the `Artwork` table. All the data in the column will be lost.
  - You are about to drop the column `title` on the `Artwork` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Artwork" DROP COLUMN "acquisitionYear",
DROP COLUMN "alternativeTitles",
DROP COLUMN "category",
DROP COLUMN "checked",
DROP COLUMN "credit",
DROP COLUMN "date",
DROP COLUMN "dateFrom",
DROP COLUMN "dimensions",
DROP COLUMN "duration",
DROP COLUMN "edition",
DROP COLUMN "editionNr",
DROP COLUMN "hasImageInS3",
DROP COLUMN "imageUrl",
DROP COLUMN "inventoryKey",
DROP COLUMN "keywords",
DROP COLUMN "movements",
DROP COLUMN "multimediaReference",
DROP COLUMN "persons",
DROP COLUMN "personsDisplay",
DROP COLUMN "place",
DROP COLUMN "systematics",
DROP COLUMN "technique",
DROP COLUMN "title",
ADD COLUMN     "about_provenance_de" TEXT,
ADD COLUMN     "about_provenance_en" TEXT,
ADD COLUMN     "acquisition_year" TEXT,
ADD COLUMN     "berner_ampel_de" TEXT,
ADD COLUMN     "berner_ampel_en" TEXT,
ADD COLUMN     "brief_description_de" TEXT,
ADD COLUMN     "brief_description_en" TEXT,
ADD COLUMN     "brief_description_source_de" TEXT,
ADD COLUMN     "brief_description_source_en" TEXT,
ADD COLUMN     "category_voc" JSONB,
ADD COLUMN     "content_description" JSONB,
ADD COLUMN     "creditline_de" TEXT,
ADD COLUMN     "creditline_en" TEXT,
ADD COLUMN     "current_location" TEXT,
ADD COLUMN     "current_location_group" JSONB,
ADD COLUMN     "date_de" TEXT,
ADD COLUMN     "date_en" TEXT,
ADD COLUMN     "date_sort" TEXT,
ADD COLUMN     "dimensions_de" TEXT,
ADD COLUMN     "dimensions_en" TEXT,
ADD COLUMN     "duration_de" TEXT,
ADD COLUMN     "duration_en" TEXT,
ADD COLUMN     "encoded_id" TEXT,
ADD COLUMN     "inscription_de" TEXT,
ADD COLUMN     "inscription_en" TEXT,
ADD COLUMN     "inscriptions_marks_de" TEXT,
ADD COLUMN     "inscriptions_marks_en" TEXT,
ADD COLUMN     "inventory_key" TEXT,
ADD COLUMN     "last_modified" TIMESTAMP(3),
ADD COLUMN     "literature" TEXT,
ADD COLUMN     "location_count" INTEGER,
ADD COLUMN     "material_technique_de" TEXT,
ADD COLUMN     "material_technique_en" TEXT,
ADD COLUMN     "multimedia_main_image" JSONB,
ADD COLUMN     "multimedia_ref" JSONB,
ADD COLUMN     "multiple_persons" BOOLEAN,
ADD COLUMN     "object_a_mul_ref" JSONB,
ADD COLUMN     "object_a_ref" JSONB,
ADD COLUMN     "object_b_mul_ref" JSONB,
ADD COLUMN     "object_b_ref" JSONB,
ADD COLUMN     "object_group_ref" JSONB,
ADD COLUMN     "object_number" TEXT,
ADD COLUMN     "on_view_de" TEXT,
ADD COLUMN     "on_view_en" TEXT,
ADD COLUMN     "online_collection_ref" JSONB,
ADD COLUMN     "other_number" TEXT,
ADD COLUMN     "ownership_group" JSONB,
ADD COLUMN     "ownership_status_group" JSONB,
ADD COLUMN     "person_list_de" TEXT,
ADD COLUMN     "person_list_en" TEXT,
ADD COLUMN     "person_masonry_de" TEXT,
ADD COLUMN     "person_masonry_en" TEXT,
ADD COLUMN     "person_multiple_ref" JSONB,
ADD COLUMN     "person_ref" JSONB,
ADD COLUMN     "person_sort" TEXT,
ADD COLUMN     "person_works_count_de" TEXT,
ADD COLUMN     "person_works_count_en" TEXT,
ADD COLUMN     "provenance_category_de" TEXT,
ADD COLUMN     "provenance_category_en" TEXT,
ADD COLUMN     "provenance_internet_public" BOOLEAN,
ADD COLUMN     "provenance_literature" TEXT,
ADD COLUMN     "provenance_placeholder_de" TEXT,
ADD COLUMN     "provenance_placeholder_en" TEXT,
ADD COLUMN     "provenance_without_date_de" TEXT,
ADD COLUMN     "provenance_without_date_en" TEXT,
ADD COLUMN     "recent_acquisition" BOOLEAN,
ADD COLUMN     "systematics_voc" JSONB,
ADD COLUMN     "title_date_de" TEXT,
ADD COLUMN     "title_date_en" TEXT,
ADD COLUMN     "title_further_de" TEXT,
ADD COLUMN     "title_further_en" TEXT,
ADD COLUMN     "title_txt" TEXT,
ADD COLUMN     "works_count_de" TEXT,
ADD COLUMN     "works_count_en" TEXT;
