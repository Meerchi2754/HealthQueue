-- AlterTable
ALTER TABLE "DoctorDetails" ADD COLUMN     "daysOff" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "workingDays" INTEGER[] DEFAULT ARRAY[0, 1, 2, 3, 4, 5, 6]::INTEGER[];

