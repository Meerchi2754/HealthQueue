import prisma from "@/lib/prisma";
import { isUniqueConflict } from "@/utils/bookingError";
import { slotStart } from "@/utils/clinicTime";
import { readPaymentIds, writePaymentIds } from "@/utils/paymentIds";

export type ConfirmResult =
  /** Paid, and the patient has the slot */
  | "booked"
  /** Paid, but the slot is gone or the clinic cancelled it */
  | "refund"
  /** This order was not created by the app */
  | "unknown";

/**
 * Records a payment that Razorpay has confirmed. Safe to call more than once:
 * the browser, the webhook and our own check can report the same payment.
 */
export async function confirmPayment(
  razorpayOrderId: string,
  razorpayPaymentId: string,
  razorpaySignature?: string,
): Promise<ConfirmResult> {
  const record = () =>
    prisma.$transaction(async (tx): Promise<ConfirmResult> => {
      // Lock the row so simultaneous reports are handled one at a time
      await tx.$queryRaw`SELECT id FROM "Payment" WHERE "razorpayOrderId" = ${razorpayOrderId} FOR UPDATE`;
      const payment = await tx.payment.findUnique({
        where: { razorpayOrderId },
        include: { appointment: true },
      });
      if (!payment) return "unknown";

      const { appointment } = payment;
      if (payment.status === "PAID") {
        const { main, extra } = readPaymentIds(payment.razorpayPaymentId);
        const known = [main, ...extra.map(({ id }) => id)];
        if (main && !known.includes(razorpayPaymentId)) {
          // Paid twice. The clinic sees the second payment as a refund due
          console.warn(`Refund needed: second payment ${razorpayPaymentId}`);
          await tx.payment.update({
            where: { id: payment.id },
            data: {
              razorpayPaymentId: writePaymentIds(main, [
                ...extra,
                { id: razorpayPaymentId, refunded: false },
              ]),
            },
          });
        }
        return appointment.status === "REJECTED" ? "refund" : "booked";
      }

      // A late payment gets its released slot back if nobody else took it and
      // the visit has not started
      const wasReleased =
        appointment.status === "REJECTED" &&
        appointment.paymentStatus === "FAILED";
      const hasStarted =
        slotStart(appointment.date, parseInt(appointment.slotTime, 10)) <=
        Date.now();
      const slotLost =
        wasReleased &&
        (hasStarted ||
          (await tx.appointment.findFirst({
            where: {
              doctorId: appointment.doctorId,
              date: appointment.date,
              slotTime: appointment.slotTime,
              status: { not: "REJECTED" },
            },
            select: { id: true },
          })) !== null);
      const status =
        wasReleased && !slotLost ? "PENDING" : appointment.status;

      await tx.payment.update({
        where: { id: payment.id },
        data: { status: "PAID", razorpayPaymentId, razorpaySignature },
      });
      await tx.appointment.update({
        where: { id: appointment.id },
        data: { status, paymentStatus: "PAID" },
      });
      return status === "REJECTED" ? "refund" : "booked";
    });

  let result: ConfirmResult;
  try {
    result = await record();
  } catch (error) {
    if (!isUniqueConflict(error)) throw error;
    // Someone booked the slot at that very moment. The second try sees it
    result = await record();
  }

  if (result === "refund") {
    console.warn(`Refund needed: payment ${razorpayPaymentId} has no slot`);
  }
  return result;
}
