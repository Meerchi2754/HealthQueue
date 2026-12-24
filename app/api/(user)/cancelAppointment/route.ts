import { cancelAppointment } from "@/services/users/cancelAppointment";
import { bookingErrorResponse } from "@/utils/bookingError";
import { getUserWithRole } from "@/utils/getUserWithRole";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const cancelSchema = z.object({ id: z.number().int().positive() });

export async function POST(req: NextRequest) {
  const user = await getUserWithRole("PATIENT");
  if (!user) {
    return NextResponse.json({ error: "Please log in again." }, { status: 401 });
  }

  const parsed = cancelSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  try {
    const refundDue = await cancelAppointment(user.id, parsed.data.id);
    return NextResponse.json({ refundDue }, { status: 200 });
  } catch (error) {
    return bookingErrorResponse(
      error,
      "Could not cancel the appointment. Please try again.",
    );
  }
}
