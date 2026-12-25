import prisma from "@/lib/prisma";
import { getRazorpay } from "@/lib/razorpay";
import { createAppointment } from "@/services/users/createAppointment";
import {
  findOwnHold,
  holdSecondsLeft,
  releaseHold,
} from "@/services/users/slotHold";
import { getDoctorName } from "@/services/users/getDoctorName";
import { blockBots } from "@/utils/blockBots";
import { BookingError, bookingErrorResponse } from "@/utils/bookingError";
import { getUserWithRole } from "@/utils/getUserWithRole";
import { bookingSchema } from "@/validation/bookingSchema";
import { NextRequest, NextResponse } from "next/server";

/** The patient's details, so they need not type them in the payment window. */
async function getPrefill(userId: number) {
  const user = await prisma.users.findUnique({
    where: { id: userId },
    select: { name: true, email: true, phonenumber: true },
  });
  return {
    name: user?.name,
    email: user?.email,
    contact: user?.phonenumber?.replace(/[^+\d]/g, "") || undefined,
  };
}

export async function POST(req: NextRequest) {
  const blocked = await blockBots();
  if (blocked) return blocked;

  const user = await getUserWithRole("PATIENT");
  if (!user) {
    return NextResponse.json(
      { error: "Please log in with a patient account." },
      { status: 401 },
    );
  }

  const parsed = bookingSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0].message },
      { status: 400 },
    );
  }
  const { patientName, doctorId, slotTime, date, gender } = parsed.data;

  try {
    // Trying again after closing the payment window: reuse the same order, so
    // the patient cannot pay twice for one booking
    const hold = await findOwnHold(user.id, doctorId, date, slotTime);
    if (hold) {
      const secondsLeft = holdSecondsLeft(hold.createdAt);
      if (hold.payment && secondsLeft > 60) {
        await prisma.appointment.update({
          where: { id: hold.id },
          data: { patientName, gender },
        });
        return NextResponse.json({
          orderId: hold.payment.razorpayOrderId,
          amount: hold.payment.amount,
          currency: hold.payment.currency,
          secondsLeft,
          prefill: await getPrefill(user.id),
        });
      }
      await releaseHold(hold.id);
    }

    const [doctor, prefill] = await Promise.all([
      getDoctorName(doctorId),
      getPrefill(user.id),
    ]);
    if (!doctor.fees) {
      throw new BookingError(
        "Online payment is not available for this doctor. Please choose cash.",
      );
    }

    // Reserve the slot first, so nobody pays for a time they cannot have
    const appointment = await createAppointment(
      user.id,
      patientName,
      doctorId,
      slotTime,
      date,
      gender,
      "online",
    );

    try {
      const amount = doctor.fees * 100; // paise
      const order = await getRazorpay().orders.create({
        amount,
        currency: "INR",
        receipt: `appointment_${appointment.id}`,
        payment_capture: true,
      });
      await prisma.payment.create({
        data: {
          appointmentId: appointment.id,
          razorpayOrderId: order.id,
          amount,
          currency: "INR",
        },
      });

      return NextResponse.json({
        orderId: order.id,
        amount,
        currency: "INR",
        secondsLeft: holdSecondsLeft(appointment.createdAt),
        prefill,
      });
    } catch (error) {
      await releaseHold(appointment.id);
      throw error;
    }
  } catch (error) {
    return bookingErrorResponse(
      error,
      "Could not start the payment. Please try again.",
    );
  }
}
