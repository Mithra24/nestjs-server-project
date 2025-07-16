/*
  Warnings:

  - You are about to drop the column `carries_subcription` on the `UserRevenueCatRelationships` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "UserRevenueCatRelationships" RENAME COLUMN "carries_subcription" TO "carries_subscription";
