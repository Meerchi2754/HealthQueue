import { NextRequest, NextResponse } from "next/server";
import { cashAppointment } from "@/component/cashAppointment";
import { findOwnHold, releaseHold } from "@/services/users/slotHold";
import { blockBots } from "@/utils/blockBots";
import { bookingErrorResponse } from "@/utils/bookingError";
import { getUserWithRole } from "@/utils/getUserWithRole";
import { bookingSchema } from "@/validation/bookingSchema";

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
    // The patient may have started an online payment, then switched to cash
    const hold = await findOwnHold(user.id, doctorId, date, slotTime);
    if (hold) await releaseHold(hold.id);

    const appointment = await cashAppointment(
      user.id,
      patientName,
      doctorId,
      slotTime,
      date,
      gender,
      "cash",
    );

    return NextResponse.json(
      {
        success: true,
        message:
          "Cash appointment created successfully. Awaiting clinic confirmation.",
        appointment: {
          id: appointment.id,
          status: appointment.status,
          paymentStatus: appointment.paymentStatus,
          date: appointment.date,
          slotTime: appointment.slotTime,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    return bookingErrorResponse(
      error,
      "Could not book the appointment. Please try again.",
    );
  }
}
