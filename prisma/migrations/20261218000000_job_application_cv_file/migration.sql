-- AlterTable
ALTER TABLE "job_applications" ADD COLUMN     "cv_key" TEXT,
ALTER COLUMN "cv_url" SET DEFAULT '';

