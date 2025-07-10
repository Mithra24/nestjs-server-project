/*
  Warnings:

  - You are about to drop the column `email_verified` on the `Users` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Users" DROP COLUMN "email_verified",
ADD COLUMN     "is_email_verified" BOOLEAN NOT NULL DEFAULT false;
