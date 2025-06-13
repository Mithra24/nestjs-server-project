-- CreateTable
CREATE TABLE "UserRevenueCatSubscriptionIds" (
    "user_revenue_cat_subscription_id" VARCHAR(25) NOT NULL,
    "user_id" VARCHAR(25) NOT NULL,
    "subscription_id" TEXT NOT NULL,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6),
    "carriesActiveSubscription" BOOLEAN NOT NULL,

    CONSTRAINT "UserRevenueCatSubscriptionIds_pkey" PRIMARY KEY ("user_revenue_cat_subscription_id")
);

-- AddForeignKey
ALTER TABLE "UserRevenueCatSubscriptionIds" ADD CONSTRAINT "UserRevenueCatSubscriptionIds_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "Users"("user_id") ON DELETE RESTRICT ON UPDATE CASCADE;
