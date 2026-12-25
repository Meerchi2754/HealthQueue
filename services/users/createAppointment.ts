import { Gender, PaymentMethod } from "@/prisma/generated/prisma/enums";
import { expiredHold, releaseExpiredHolds } from "@/services/users/slotHold";
import {
  BookingError,
  isUniqueConflict,
  SLOT_TAKEN,
} from "@/utils/bookingError";
import { activeDoctor } from "@/utils/activeDoctor";
import { clinicToday, slotStart } from "@/utils/clinicTime";
import { worksOn } from "@/utils/worksOn";

import prisma from "@/lib/prisma";

const MAX_DAYS_AHEAD = 15;
const MAX_UPCOMING = 3;

/** Returns the doctor's fee if the slot can be booked. */
async function checkSlot(doctorId: number, slotTime: string, date: string) {
  const doctor = await prisma.doctorDetails.findFirst({
    where: { doctorId, ...activeDoctor },
    select: {
      isAvailable: true,
      startTime: true,
      endTime: true,
      fees: true,
      workingDays: true,
      daysOff: true,
    },
  });
  if (
    !doctor?.isAvailable ||
    doctor.startTime === null ||
    doctor.endTime === null
  ) {
    throw new BookingError("This doctor is not taking bookings right now.");
  }

  if (!worksOn(doctor, date)) {
    throw new BookingError("This doctor is not available on this day.");
  }

  const hour = parseInt(slotTime, 10);
  if (
    slotTime !== `${hour}:00 - ${hour + 1}:00` ||
    hour < doctor.startTime ||
    hour >= doctor.endTime
  ) {
    throw new BookingError("This time is outside the doctor's hours.");
  }

  const startsAt = slotStart(date, hour);
  const latest = Date.now() + MAX_DAYS_AHEAD * 24 * 60 * 60 * 1000;
  if (!(startsAt > Date.now() && startsAt < latest)) {
    throw new BookingError("This time can no longer be booked.");
  }
  return doctor.fees;
}

/** Books a slot. The database allows only one active booking for each slot. */
export async function createAppointment(
  patientId: number,
  patientName: string,
  doctorId: number,
  slotTime: string,
  date: string,
  gender: Gender,
  paymentMethod: PaymentMethod,
) {
  const fees = await checkSlot(doctorId, slotTime, date);
  await releaseExpiredHolds();

  try {
    return await prisma.$transaction(async (tx) => {
      // Lock the patient's row, so bookings sent at once are counted in turn
      await tx.$queryRaw`SELECT id FROM "Users" WHERE id = ${patientId} FOR UPDATE`;
      const active = await tx.appointment.findMany({
        where: {
          patientId,
          status: { not: "REJECTED" },
          date: { gte: clinicToday() },
          NOT: expiredHold(),
        },
        select: { date: true, slotTime: true },
      });
      const upcoming = active.filter(
        (a) => slotStart(a.date, parseInt(a.slotTime, 10)) > Date.now(),
      );
      if (upcoming.length >= MAX_UPCOMING) {
        throw new BookingError(
          `You already have ${MAX_UPCOMING} upcoming appointments. You can book again after one of them.`,
          409,
        );
      }

      return tx.appointment.create({
        data: {
          patientId,
          doctorId,
          patientName,
          paymentMethod,
          slotTime,
          date,
          status: "PENDING",
          gender: gender,
          // Kept from booking time, so a later fee change has no effect
          cashAmount: paymentMethod === "cash" && fees ? fees * 100 : null,
        },
      });
    });
  } catch (error) {
    if (isUniqueConflict(error)) {
      throw new BookingError(SLOT_TAKEN, 409);
    }
    throw error;
  }
}
