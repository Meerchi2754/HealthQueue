import prisma from "@/lib/prisma";
import { BookingError } from "@/utils/bookingError";
import { ofClinic } from "@/utils/ofClinic";
import { readPaymentIds, writePaymentIds } from "@/utils/paymentIds";

/** Records that a cash booking was paid, with the fee from when it was booked. */
export async function markCashPaid(clinicId: number, id: number) {
  const appointment = await prisma.appointment.findFirst({
    where: { id, ...ofClinic(clinicId) },
    select: {
      paymentMethod: true,
      paymentStatus: true,
      cashAmount: true,
      doctor: { select: { doctorDetails: { select: { fees: true } } } },
    },
  });
  if (!appointment) {
    throw new BookingError("Appointment not found.", 404);
  }
  if (appointment.paymentMethod !== "cash") {
    throw new BookingError("This appointment is not a cash payment.");
  }
  if (appointment.paymentStatus === "PAID") return;

  // The doctor may have had no fee yet when this was booked
  const fees = appointment.doctor.doctorDetails?.fees;
  const cashAmount = appointment.cashAmount ?? (fees ? fees * 100 : null);
  if (cashAmount === null) {
    throw new BookingError("Set this doctor's fee first, then mark it paid.");
  }

  const { count } = await prisma.appointment.updateMany({
    where: { id, status: { not: "REJECTED" }, ...ofClinic(clinicId) },
    data: { paymentStatus: "PAID", cashAmount },
  });
  if (count === 0) {
    throw new BookingError("This appointment was cancelled.", 409);
  }
}

/** Records a refund the clinic has already made. It does not send any money. */
export async function markRefunded(clinicId: number, id: number) {
  const { count } = await prisma.appointment.updateMany({
    where: {
      id,
      ...ofClinic(clinicId),
      status: "REJECTED",
      paymentStatus: "PAID",
      refundedAt: null,
    },
    data: { refundedAt: new Date() },
  });
  if (count === 0) {
    throw new BookingError("No refund is due for this appointment.", 409);
  }
}

/** Records the refund of a second payment for the same booking. */
export async function markExtraRefunded(
  clinicId: number,
  id: number,
  razorpayPaymentId: string,
) {
  await prisma.$transaction(async (tx) => {
    // Lock the row, because a payment report may be changing the same text
    await tx.$queryRaw`SELECT id FROM "Payment" WHERE "appointmentId" = ${id} FOR UPDATE`;
    const payment = await tx.payment.findUnique({
      where: { appointmentId: id, appointment: ofClinic(clinicId) },
      select: { razorpayPaymentId: true },
    });
    const { main, extra } = readPaymentIds(payment?.razorpayPaymentId);
    const isDue = extra.some((p) => p.id === razorpayPaymentId && !p.refunded);
    if (!main || !isDue) {
      throw new BookingError("No refund is due for this payment.", 409);
    }
    await tx.payment.update({
      where: { appointmentId: id },
      data: {
        razorpayPaymentId: writePaymentIds(
          main,
          extra.map((p) =>
            p.id === razorpayPaymentId ? { ...p, refunded: true } : p,
          ),
        ),
      },
    });
  });
}
