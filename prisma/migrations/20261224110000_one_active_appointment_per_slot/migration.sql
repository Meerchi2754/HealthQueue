-- CreateIndex
CREATE UNIQUE INDEX "Appointment_active_slot_key" ON "Appointment"("doctorId", "date", "slotTime") WHERE (status <> 'REJECTED');
