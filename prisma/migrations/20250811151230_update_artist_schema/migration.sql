/*
  Warnings:

  - You are about to drop the column `birthCountry` on the `Artist` table. All the data in the column will be lost.
  - You are about to drop the column `birthDate` on the `Artist` table. All the data in the column will be lost.
  - You are about to drop the column `birthPlace` on the `Artist` table. All the data in the column will be lost.
  - You are about to drop the column `birthPrefix` on the `Artist` table. All the data in the column will be lost.
  - You are about to drop the column `currentLocation` on the `Artist` table. All the data in the column will be lost.
  - You are about to drop the column `deathCountry` on the `Artist` table. All the data in the column will be lost.
  - You are about to drop the column `deathDate` on the `Artist` table. All the data in the column will be lost.
  - You are about to drop the column `deathPlace` on the `Artist` table. All the data in the column will be lost.
  - You are about to drop the column `deathPrefix` on the `Artist` table. All the data in the column will be lost.
  - You are about to drop the column `lifeDataCombined` on the `Artist` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Artist" DROP COLUMN "birthCountry",
DROP COLUMN "birthDate",
DROP COLUMN "birthPlace",
DROP COLUMN "birthPrefix",
DROP COLUMN "currentLocation",
DROP COLUMN "deathCountry",
DROP COLUMN "deathDate",
DROP COLUMN "deathPlace",
DROP COLUMN "deathPrefix",
DROP COLUMN "lifeDataCombined",
ADD COLUMN     "birth_country" TEXT,
ADD COLUMN     "birth_date" TEXT,
ADD COLUMN     "birth_place" TEXT,
ADD COLUMN     "birth_prefix" TEXT,
ADD COLUMN     "current_location" TEXT,
ADD COLUMN     "death_country" TEXT,
ADD COLUMN     "death_date" TEXT,
ADD COLUMN     "death_place" TEXT,
ADD COLUMN     "death_prefix" TEXT,
ADD COLUMN     "last_modified" TIMESTAMP(3),
ADD COLUMN     "life_data_combined" TEXT,
ADD COLUMN     "per_birth_year_txt" INTEGER,
ADD COLUMN     "per_date_txt_de" TEXT,
ADD COLUMN     "per_date_txt_en" TEXT,
ADD COLUMN     "per_gnd_link_txt" TEXT,
ADD COLUMN     "per_object_ref" JSONB,
ADD COLUMN     "per_person_sort_txt" TEXT,
ADD COLUMN     "per_person_txt_de" TEXT,
ADD COLUMN     "per_person_txt_en" TEXT,
ADD COLUMN     "per_url_grp" JSONB;
