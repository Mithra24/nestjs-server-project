-- CreateTable
CREATE TABLE "UserAccountResetTokens" (
    "user_account_reset_token_id" VARCHAR(25) NOT NULL,
    "user_id" VARCHAR(25) NOT NULL,
    "is_redeemed" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6),

    CONSTRAINT "UserAccountResetTokens_pkey" PRIMARY KEY ("user_account_reset_token_id")
);

-- AddForeignKey
ALTER TABLE "UserAccountResetTokens" ADD CONSTRAINT "UserAccountResetTokens_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "Users"("user_id") ON DELETE RESTRICT ON UPDATE CASCADE;
