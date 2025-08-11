/*
  Warnings:

  - You are about to drop the column `birth_country` on the `Artist` table. All the data in the column will be lost.
  - You are about to drop the column `birth_prefix` on the `Artist` table. All the data in the column will be lost.
  - You are about to drop the column `current_location` on the `Artist` table. All the data in the column will be lost.
  - You are about to drop the column `death_country` on the `Artist` table. All the data in the column will be lost.
  - You are about to drop the column `death_prefix` on the `Artist` table. All the data in the column will be lost.
  - You are about to drop the column `gender` on the `Artist` table. All the data in the column will be lost.
  - You are about to drop the column `nationality` on the `Artist` table. All the data in the column will be lost.
  - You are about to drop the column `type` on the `Artist` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Artist" DROP COLUMN "birth_country",
DROP COLUMN "birth_prefix",
DROP COLUMN "current_location",
DROP COLUMN "death_country",
DROP COLUMN "death_prefix",
DROP COLUMN "gender",
DROP COLUMN "nationality",
DROP COLUMN "type";
