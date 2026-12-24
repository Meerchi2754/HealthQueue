import { updateSchedule } from "@/services/doctor/doctorPortal";
import { getUserWithRole } from "@/utils/getUserWithRole";
import { scheduleSchema } from "@/validation/scheduleSchema";
import { NextRequest, NextResponse } from "next/server";

/** Lets doctors set their own working days and days off. */
export async function PATCH(req: NextRequest) {
  const user = await getUserWithRole("DOCTOR");
  if (!user) {
    return NextResponse.json({ error: "Please log in again." }, { status: 401 });
  }

  const parsed = scheduleSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0].message },
      { status: 400 },
    );
  }

  try {
    if (!(await updateSchedule(user.id, parsed.data))) {
      return NextResponse.json(
        { error: "Save your details first, then set your days." },
        { status: 409 },
      );
    }
    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    console.error("Error saving schedule:", error);
    return NextResponse.json(
      { error: "Could not save your days. Please try again." },
      { status: 500 },
    );
  }
}
