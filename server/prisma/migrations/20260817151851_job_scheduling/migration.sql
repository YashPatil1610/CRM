-- AlterTable
ALTER TABLE "jobs" ADD COLUMN     "assignedColor" TEXT,
ADD COLUMN     "scheduledEnd" TIMESTAMP(3),
ADD COLUMN     "scheduledStart" TIMESTAMP(3);
