-- CreateTable
CREATE TABLE "UserRevenueCatAccounts" (
    "user_revenue_cat_subscription_id" VARCHAR(25) NOT NULL,
    "user_id" VARCHAR(25) NOT NULL,
    "customer_id" TEXT NOT NULL,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6),
    "carriesActiveSubscription" BOOLEAN NOT NULL,

    CONSTRAINT "UserRevenueCatAccounts_pkey" PRIMARY KEY ("user_revenue_cat_subscription_id")
);

-- AddForeignKey
ALTER TABLE "UserRevenueCatAccounts" ADD CONSTRAINT "UserRevenueCatAccounts_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "Users"("user_id") ON DELETE RESTRICT ON UPDATE CASCADE;
