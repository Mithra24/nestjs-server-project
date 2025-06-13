-- CreateTable
CREATE TABLE "UserStripeSubscriptionIds" (
    "user_stripe_subscription_id" VARCHAR(25) NOT NULL,
    "user_id" VARCHAR(25) NOT NULL,
    "subscription_id" TEXT NOT NULL,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6),
    "isActive" BOOLEAN NOT NULL,

    CONSTRAINT "UserStripeSubscriptionIds_pkey" PRIMARY KEY ("user_stripe_subscription_id")
);

-- AddForeignKey
ALTER TABLE "UserStripeSubscriptionIds" ADD CONSTRAINT "UserStripeSubscriptionIds_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "Users"("user_id") ON DELETE RESTRICT ON UPDATE CASCADE;
