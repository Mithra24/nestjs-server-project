-- CreateTable
CREATE TABLE "UserOneTimeAccess" (
    "user_One_Time_Password" VARCHAR(25) NOT NULL,
    "user_id" TEXT NOT NULL,
    "one_Time_Password" TEXT NOT NULL,
    "is_Reedemed" BOOLEAN NOT NULL,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6),

    CONSTRAINT "UserOneTimeAccess_pkey" PRIMARY KEY ("user_One_Time_Password")
);

-- AddForeignKey
ALTER TABLE "UserOneTimeAccess" ADD CONSTRAINT "UserOneTimeAccess_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "Users"("user_id") ON DELETE RESTRICT ON UPDATE CASCADE;
