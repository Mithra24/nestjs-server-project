/*
  Warnings:

  - You are about to drop the column `trail_period` on the `AppPlans` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "AppPlans" RENAME COLUMN "trail_period" TO "trial_period";
