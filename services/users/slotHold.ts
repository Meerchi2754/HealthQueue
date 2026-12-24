import prisma from "@/lib/prisma";
import { syncOrder } from "@/services/payment/syncPayments";
import { BookingError } from "@/utils/bookingError";

/** How long an unpaid online booking keeps its slot. */
export const HOLD_MINUTES = 15;

// If Razorpay cannot be reached, a slot is kept this long before it is released
const UNCHECKED_MINUTES = 60;
const CHECKS_AT_ONCE = 10;

const unpaidOnline = {
  paymentMethod: "online",
  paymentStatus: "CREATED",
  status: "PENDING",
} as const;

// REJECTED frees the slot. FAILED records that it was never paid for, which
// tells a late payment apart from a booking the clinic cancelled.
const released = { status: "REJECTED", paymentStatus: "FAILED" } as const;

export function expiredHold() {
  return {
    ...unpaidOnline,
    createdAt: { lt: new Date(Date.now() - HOLD_MINUTES * 60 * 1000) },
  };
}

/** Frees slots whose time to pay is over, unless Razorpay says they were paid. */
export async function releaseExpiredHolds() {
  const holds = await prisma.appointment.findMany({
    where: expiredHold(),
    select: {
      id: true,
      createdAt: true,
      payment: { select: { razorpayOrderId: true } },
    },
  });
  const giveUpBefore = Date.now() - UNCHECKED_MINUTES * 60 * 1000;

  for (let i = 0; i < holds.length; i += CHECKS_AT_ONCE) {
    await Promise.all(
      holds.slice(i, i + CHECKS_AT_ONCE).map(async (hold) => {
        const result = hold.payment
          ? await syncOrder(hold.payment.razorpayOrderId)
          : "unpaid";
        if (
          result === "unpaid" ||
          (result === "unreachable" && hold.createdAt.getTime() < giveUpBefore)
        ) {
          await releaseHold(hold.id);
        }
      }),
    );
  }
}

/** Releases an unpaid booking. Does nothing if it was paid in the meantime. */
export async function releaseHold(appointmentId: number) {
  await prisma.appointment.updateMany({
    where: { id: appointmentId, ...unpaidOnline },
    data: released,
  });
}

/**
 * The patient's own unpaid booking for this slot, if they are trying again.
 * Stops them if the first try was paid after all.
 */
export async function findOwnHold(
  patientId: number,
  doctorId: number,
  date: string,
  slotTime: string,
) {
  const hold = await prisma.appointment.findFirst({
    where: { ...unpaidOnline, patientId, doctorId, date, slotTime },
    include: { payment: true },
  });
  if (
    hold?.payment &&
    (await syncOrder(hold.payment.razorpayOrderId)) === "paid"
  ) {
    throw new BookingError(
      "You have already paid for this time. You can see it in your history.",
      409,
    );
  }
  return hold;
}

export function holdSecondsLeft(createdAt: Date) {
  const endsAt = createdAt.getTime() + HOLD_MINUTES * 60 * 1000;
  return Math.max(0, Math.floor((endsAt - Date.now()) / 1000));
}
