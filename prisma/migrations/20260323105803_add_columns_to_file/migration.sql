/*
  Warnings:

  - Added the required column `multerName` to the `files` table without a default value. This is not possible if the table is not empty.
  - Added the required column `originalName` to the `files` table without a default value. This is not possible if the table is not empty.
  - Made the column `folderId` on table `files` required. This step will fail if there are existing NULL values in that column.

*/
-- DropForeignKey
ALTER TABLE "files" DROP CONSTRAINT "files_folderId_fkey";

-- AlterTable
ALTER TABLE "files" ADD COLUMN     "multerName" TEXT NOT NULL,
ADD COLUMN     "originalName" TEXT NOT NULL,
ALTER COLUMN "folderId" SET NOT NULL;

-- AddForeignKey
ALTER TABLE "files" ADD CONSTRAINT "files_folderId_fkey" FOREIGN KEY ("folderId") REFERENCES "folders"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
