import prisma from "@/lib/prisma";
import { BookingError } from "@/utils/bookingError";
import { CANCEL_HOURS, canCancel } from "@/utils/cancelRule";

/** Cancels the patient's own appointment. Returns true if a refund is due. */
export async function cancelAppointment(patientId: number, id: number) {
  const appointment = await prisma.appointment.findFirst({
    where: { id, patientId },
    select: { date: true, slotTime: true },
  });
  if (!appointment) {
    throw new BookingError("Appointment not found.", 404);
  }
  if (!canCancel(appointment.date, appointment.slotTime)) {
    throw new BookingError(
      `Appointments can only be cancelled up to ${CANCEL_HOURS} hours before. Please contact the clinic.`,
      409,
    );
  }

  const { count } = await prisma.appointment.updateMany({
    where: { id, patientId, status: { not: "REJECTED" } },
    data: { status: "REJECTED", cancelledBy: "PATIENT" },
  });
  if (count === 0) {
    throw new BookingError("This appointment is already cancelled.", 409);
  }

  // Read after cancelling, in case a payment arrived in the meantime
  const { paymentStatus } = await prisma.appointment.findUniqueOrThrow({
    where: { id },
    select: { paymentStatus: true },
  });
  return paymentStatus === "PAID";
}
