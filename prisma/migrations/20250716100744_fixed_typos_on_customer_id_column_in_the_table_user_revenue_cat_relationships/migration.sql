/*
  Warnings:

  - You are about to drop the column `customer_Id` on the `UserRevenueCatRelationships` table. All the data in the column will be lost.
  - Added the required column `customer_id` to the `UserRevenueCatRelationships` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "UserRevenueCatRelationships" RENAME COLUMN "customer_Id" TO   "customer_id" ;
