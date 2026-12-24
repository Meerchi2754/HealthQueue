-- CreateEnum
CREATE TYPE "CancelledBy" AS ENUM ('PATIENT', 'CLINIC');

-- AlterTable
ALTER TABLE "Appointment" ADD COLUMN     "cancelledBy" "CancelledBy",
ADD COLUMN     "cashAmount" INTEGER,
ADD COLUMN     "refundedAt" TIMESTAMP(3);

