-- CreateTable
CREATE TABLE "UserAccessPrivileges" (
    "user_access_privileges" VARCHAR(25) NOT NULL,
    "create_plans" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(6),

    CONSTRAINT "UserAccessPrivileges_pkey" PRIMARY KEY ("user_access_privileges")
);

-- CreateTable
CREATE TABLE "Projects" (
    "project_id" VARCHAR(25) NOT NULL,
    "app_name" VARCHAR(255) NOT NULL,
    "bundle_id" VARCHAR(255) NOT NULL,

    CONSTRAINT "Projects_pkey" PRIMARY KEY ("project_id")
);

-- CreateTable
CREATE TABLE "AppPlans" (
    "app_plan_id" VARCHAR(25) NOT NULL,
    "project_id" VARCHAR(25) NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "description" VARCHAR(255),
    "price" DOUBLE PRECISION NOT NULL,
    "currency" VARCHAR(10) NOT NULL,
    "trail_period" INTEGER,
    "created_at" TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" VARCHAR(25) NOT NULL,
    "updated_by" VARCHAR(25),
    "updated_at" TIMESTAMP(6),
    "is_active" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "AppPlans_pkey" PRIMARY KEY ("app_plan_id")
);

-- AddForeignKey
ALTER TABLE "AppPlans" ADD CONSTRAINT "AppPlans_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "Users"("user_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AppPlans" ADD CONSTRAINT "AppPlans_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "Projects"("project_id") ON DELETE RESTRICT ON UPDATE CASCADE;
