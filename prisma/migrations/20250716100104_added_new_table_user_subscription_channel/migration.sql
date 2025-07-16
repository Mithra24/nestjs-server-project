/*
  Warnings:

  - You are about to drop the `UserStripeSubscriptionIds` table. If the table is not empty, all the data it contains will be lost.

*/
-- CreateEnum
CREATE TYPE "EnumSubscriptionChannel" AS ENUM ('revenueCat', 'stripe', 'razorPay');

-- DropForeignKey
ALTER TABLE "UserStripeSubscriptionIds" DROP CONSTRAINT "UserStripeSubscriptionIds_user_id_fkey";

-- DropTable
DROP TABLE "UserStripeSubscriptionIds";

-- CreateTable
CREATE TABLE "UserSubscriptionChannel" (
    "user_subscription_channel_id" VARCHAR(25) NOT NULL,
    "subscription_channel" "EnumSubscriptionChannel" NOT NULL,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6),

    CONSTRAINT "UserSubscriptionChannel_pkey" PRIMARY KEY ("user_subscription_channel_id")
);

-- CreateTable
CREATE TABLE "UserStripeSubscription" (
    "user_stripe_subscription_id" VARCHAR(25) NOT NULL,
    "user_subscription_channel_id" VARCHAR(25) NOT NULL,
    "subscription_id" TEXT NOT NULL,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6),
    "isActive" BOOLEAN NOT NULL,

    CONSTRAINT "UserStripeSubscription_pkey" PRIMARY KEY ("user_stripe_subscription_id")
);

-- AddForeignKey
ALTER TABLE "UserStripeSubscription" ADD CONSTRAINT "UserStripeSubscription_user_subscription_channel_id_fkey" FOREIGN KEY ("user_subscription_channel_id") REFERENCES "UserSubscriptionChannel"("user_subscription_channel_id") ON DELETE RESTRICT ON UPDATE CASCADE;
