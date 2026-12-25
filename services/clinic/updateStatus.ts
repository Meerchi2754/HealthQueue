import prisma from "@/lib/prisma";
import { AppointmentStatus } from "@/prisma/generated/prisma/enums";
import { BookingError } from "@/utils/bookingError";
import { ofClinic } from "@/utils/ofClinic";

/** Changes the status for the clinic, and records it when the clinic cancels. */
export async function updateStatus(
  clinicId: number,
  id: number,
  status: AppointmentStatus,
) {
  const { count } =
    status === "REJECTED"
      ? await prisma.appointment.updateMany({
          where: { id, status: { not: "REJECTED" }, ...ofClinic(clinicId) },
          data: { status, cancelledBy: "CLINIC" },
        })
      : await prisma.appointment.updateMany({
          where: {
            id,
            ...ofClinic(clinicId),
            refundedAt: null,
            // Confirming an unpaid online booking would hold the slot for free
            OR: [
              { paymentMethod: { not: "online" } },
              { paymentStatus: "PAID" },
            ],
          },
          data: { status, cancelledBy: null },
        });
  if (count > 0) return;

  const appointment = await prisma.appointment.findFirst({
    where: { id, ...ofClinic(clinicId) },
    select: { refundedAt: true },
  });
  if (!appointment) {
    throw new BookingError("Appointment not found.", 404);
  }
  // Already cancelled, for example by the patient a moment ago
  if (status === "REJECTED") return;
  throw new BookingError(
    appointment.refundedAt
      ? "This appointment was refunded. Please make a new booking instead."
      : "This online booking has not been paid yet.",
    409,
  );
}
