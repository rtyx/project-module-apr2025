/*
  Warnings:

  - You are about to drop the column `nodeId` on the `Category` table. All the data in the column will be lost.
  - You are about to drop the column `nodeId` on the `Systematic` table. All the data in the column will be lost.

*/
-- DropIndex
DROP INDEX "Category_nodeId_key";

-- DropIndex
DROP INDEX "Systematic_nodeId_key";

-- AlterTable
ALTER TABLE "Category" DROP COLUMN "nodeId",
ALTER COLUMN "id" DROP DEFAULT;
DROP SEQUENCE "Category_id_seq";

-- AlterTable
ALTER TABLE "Systematic" DROP COLUMN "nodeId",
ALTER COLUMN "id" DROP DEFAULT;
DROP SEQUENCE "Systematic_id_seq";
