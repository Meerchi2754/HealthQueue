-- CreateTable
CREATE TABLE "SuperAdmin" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SuperAdmin_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "SuperAdmin_email_key" ON "SuperAdmin"("email");

-- AlterTable
ALTER TABLE "Users" ADD COLUMN "isActive" BOOLEAN NOT NULL DEFAULT true;

-- AlterTable
ALTER TABLE "DoctorDetails" ADD COLUMN "clinicId" INTEGER;

-- CreateIndex
CREATE INDEX "DoctorDetails_clinicId_idx" ON "DoctorDetails"("clinicId");

-- AddForeignKey
ALTER TABLE "DoctorDetails" ADD CONSTRAINT "DoctorDetails_clinicId_fkey" FOREIGN KEY ("clinicId") REFERENCES "Users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- Link the existing doctors, but only if there is no doubt which clinic is theirs
UPDATE "DoctorDetails"
SET "clinicId" = (SELECT min("id") FROM "Users" WHERE "role" = 'CLINIC')
WHERE (SELECT count(*) FROM "Users" WHERE "role" = 'CLINIC') = 1;
