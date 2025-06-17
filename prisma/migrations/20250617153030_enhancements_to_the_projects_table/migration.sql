-- AlterTable
ALTER TABLE "Projects" ADD COLUMN     "updated_at" TIMESTAMP(6),
ADD COLUMN     "updated_by" VARCHAR(25);
