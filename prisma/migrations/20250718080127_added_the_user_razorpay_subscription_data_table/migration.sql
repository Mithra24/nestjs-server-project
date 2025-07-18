/*
  Warnings:

  - Added the required column `user_id` to the `UserSubscriptionChannel` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "UserSubscriptionChannel" ADD COLUMN     "user_id" TEXT NOT NULL;

-- CreateTable
CREATE TABLE "UserRazorpaySubscriptionData" (
    "user_password_id" VARCHAR(25) NOT NULL,
    "user_id" VARCHAR(25) NOT NULL,
    "order_id" VARCHAR(255) NOT NULL,
    "payment_id" VARCHAR(255),
    "currency" VARCHAR(25) NOT NULL,
    "payment_status" VARCHAR(25),
    "payment_method" VARCHAR(25),
    "amount" VARCHAR(25) NOT NULL,
    "customer_mail" VARCHAR(25),
    "customer_contact" VARCHAR(25),
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6),

    CONSTRAINT "UserRazorpaySubscriptionData_pkey" PRIMARY KEY ("user_password_id")
);

-- AddForeignKey
ALTER TABLE "UserSubscriptionChannel" ADD CONSTRAINT "UserSubscriptionChannel_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "Users"("user_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserRazorpaySubscriptionData" ADD CONSTRAINT "UserRazorpaySubscriptionData_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "UserSubscriptionChannel"("user_subscription_channel_id") ON DELETE RESTRICT ON UPDATE CASCADE;
