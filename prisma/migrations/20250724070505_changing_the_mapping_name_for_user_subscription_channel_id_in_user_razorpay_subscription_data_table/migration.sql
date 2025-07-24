/*
  Warnings:

  - You are about to drop the column `user_id` on the `UserRazorpaySubscriptionData` table. All the data in the column will be lost.
  - Added the required column `user_subscription_channel_id` to the `UserRazorpaySubscriptionData` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "UserRazorpaySubscriptionData" DROP CONSTRAINT "UserRazorpaySubscriptionData_user_id_fkey";

-- AlterTable
ALTER TABLE "UserRazorpaySubscriptionData" DROP COLUMN "user_id",
ADD COLUMN     "user_subscription_channel_id" VARCHAR(25) NOT NULL;

-- AddForeignKey
ALTER TABLE "UserRazorpaySubscriptionData" ADD CONSTRAINT "UserRazorpaySubscriptionData_user_subscription_channel_id_fkey" FOREIGN KEY ("user_subscription_channel_id") REFERENCES "UserSubscriptionChannel"("user_subscription_channel_id") ON DELETE RESTRICT ON UPDATE CASCADE;
