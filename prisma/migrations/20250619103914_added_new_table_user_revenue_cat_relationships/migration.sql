-- CreateTable
CREATE TABLE "UserRevenueCatRelationships" (
    "user_revenue_cat_id" VARCHAR(25) NOT NULL,
    "user_id" VARCHAR(25) NOT NULL,
    "reveneue_cat_user_id" VARCHAR(255) NOT NULL,
    "carries_subcription" BOOLEAN NOT NULL DEFAULT false,
    "is_deregistered" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6),

    CONSTRAINT "UserRevenueCatRelationships_pkey" PRIMARY KEY ("user_revenue_cat_id")
);

-- AddForeignKey
ALTER TABLE "UserRevenueCatRelationships" ADD CONSTRAINT "UserRevenueCatRelationships_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "Users"("user_id") ON DELETE RESTRICT ON UPDATE CASCADE;
