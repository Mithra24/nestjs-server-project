/*
  Warnings:

  - You are about to drop the column `reveneue_cat_user_id` on the `UserRevenueCatRelationships` table. All the data in the column will be lost.
  - You are about to drop the `UserRevenueCatAccounts` table. If the table is not empty, all the data it contains will be lost.
  - Added the required column `customer_Id` to the `UserRevenueCatRelationships` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "UserRevenueCatAccounts" DROP CONSTRAINT "UserRevenueCatAccounts_user_id_fkey";

-- AlterTable
ALTER TABLE "UserRevenueCatRelationships" RENAME COLUMN "reveneue_cat_user_id" TO "customer_Id";

-- DropTable
DROP TABLE "UserRevenueCatAccounts";
