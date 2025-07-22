/*
  Warnings:

  - Added the required column `plan_id` to the `UserSubscriptionChannel` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "UserSubscriptionChannel" ADD COLUMN     "Is_subscription_Active" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "plan_id" VARCHAR(255) NOT NULL;

-- AddForeignKey
ALTER TABLE "UserSubscriptionChannel" ADD CONSTRAINT "UserSubscriptionChannel_plan_id_fkey" FOREIGN KEY ("plan_id") REFERENCES "AppPlans"("app_plan_id") ON DELETE RESTRICT ON UPDATE CASCADE;
