import { AppointmentStatus } from "@/prisma/generated/prisma/enums";
import { bookingErrorResponse, isUniqueConflict } from "@/utils/bookingError";
import { getClinicUser } from "@/utils/getClinicUser";
import { updateStatus } from "@/services/clinic/updateStatus";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const statusSchema = z.object({
  id: z.number().int().positive(),
  status: z.enum(AppointmentStatus),
});

export async function POST(req: NextRequest) {
  const clinic = await getClinicUser();
  if (!clinic) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsed = statusSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  try {
    //Update APPOINTMENT STATUS:
    await updateStatus(clinic.id, parsed.data.id, parsed.data.status);
    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    if (isUniqueConflict(error)) {
      return NextResponse.json(
        { error: "Another appointment now has this time." },
        { status: 409 },
      );
    }
    return bookingErrorResponse(
      error,
      "Could not update the status. Please try again.",
    );
  }
}
