-- AlterTable
ALTER TABLE "AppPlans" ADD COLUMN     "global" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "target_country" VARCHAR(10);
