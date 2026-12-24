import { updateOwnDetails } from "@/services/doctor/doctorPortal";
import { getUserWithRole } from "@/utils/getUserWithRole";
import { ownDetailsSchema } from "@/validation/doctorFormSchema";
import { NextRequest, NextResponse } from "next/server";

/** Lets doctors change their own details, and nobody else's. */
export async function PATCH(req: NextRequest) {
  const user = await getUserWithRole("DOCTOR");
  if (!user) {
    return NextResponse.json({ error: "Please log in again." }, { status: 401 });
  }

  const parsed = ownDetailsSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { message: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  }

  try {
    await updateOwnDetails(user.id, parsed.data);
    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    console.error("Error saving doctor details:", error);
    return NextResponse.json(
      { error: "Could not save your details. Please try again." },
      { status: 500 },
    );
  }
}
