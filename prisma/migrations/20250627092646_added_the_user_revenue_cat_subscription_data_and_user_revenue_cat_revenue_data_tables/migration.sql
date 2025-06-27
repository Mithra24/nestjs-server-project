/*
  Warnings:

  - You are about to drop the `UserRevenueCatSubscriptionIds` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "UserRevenueCatSubscriptionIds" DROP CONSTRAINT "UserRevenueCatSubscriptionIds_user_id_fkey";

-- DropTable
DROP TABLE "UserRevenueCatSubscriptionIds";

-- CreateTable
CREATE TABLE "UserRevenueCatSubscriptionData" (
    "user_revenue_cat_subscription_data_id" VARCHAR(25) NOT NULL,
    "user_revenue_cat_id" VARCHAR(255) NOT NULL,
    "subscription_id" TEXT NOT NULL,
    "auto_renewal_status" TEXT NOT NULL,
    "product_id" TEXT NOT NULL,
    "store_subscription_identifier" TEXT NOT NULL,
    "current_period_starts_at" TIMESTAMP(6) NOT NULL,
    "current_period_ends_at" TIMESTAMP(6) NOT NULL,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "UserRevenueCatSubscriptionData_pkey" PRIMARY KEY ("user_revenue_cat_subscription_data_id")
);

-- CreateTable
CREATE TABLE "UserRevenueCatRevenueData" (
    "user_revenue_cat_revenue_data_id" VARCHAR(25) NOT NULL,
    "user_revenue_cat_subscription_data_id" VARCHAR(255) NOT NULL,
    "commission" DECIMAL(65,30) NOT NULL,
    "currency" TEXT NOT NULL,
    "gross" DECIMAL(65,30) NOT NULL,
    "proceeds" DECIMAL(65,30) NOT NULL,
    "tax" DECIMAL(65,30) NOT NULL,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "UserRevenueCatRevenueData_pkey" PRIMARY KEY ("user_revenue_cat_revenue_data_id")
);

-- AddForeignKey
ALTER TABLE "UserRevenueCatSubscriptionData" ADD CONSTRAINT "UserRevenueCatSubscriptionData_user_revenue_cat_id_fkey" FOREIGN KEY ("user_revenue_cat_id") REFERENCES "UserRevenueCatRelationships"("user_revenue_cat_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserRevenueCatRevenueData" ADD CONSTRAINT "UserRevenueCatRevenueData_user_revenue_cat_subscription_da_fkey" FOREIGN KEY ("user_revenue_cat_subscription_data_id") REFERENCES "UserRevenueCatSubscriptionData"("user_revenue_cat_subscription_data_id") ON DELETE RESTRICT ON UPDATE CASCADE;
