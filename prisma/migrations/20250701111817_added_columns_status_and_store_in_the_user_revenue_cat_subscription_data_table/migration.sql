/*
  Warnings:

  - Added the required column `store` to the `UserRevenueCatSubscriptionData` table without a default value. This is not possible if the table is not empty.
  - Added the required column `subscription_status` to the `UserRevenueCatSubscriptionData` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "UserRevenueCatSubscriptionData" ADD COLUMN     "store" TEXT,
ADD COLUMN     "subscription_status" TEXT;

