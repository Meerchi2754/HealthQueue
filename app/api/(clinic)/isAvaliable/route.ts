import { changeAvailable } from "@/services/clinic/changeAvailable";
import { getUserWithRole } from "@/utils/getUserWithRole";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const availabilitySchema = z.object({ isAvailable: z.boolean() });

/** Lets a doctor switch their own availability on or off. */
export async function PATCH(req: NextRequest) {
  const user = await getUserWithRole("DOCTOR");
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsed = availabilitySchema.safeParse(
    await req.json().catch(() => null),
  );
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  try {
    await changeAvailable(user.id, parsed.data.isAvailable);
    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    console.error("Could not change the availability:", error);
    return NextResponse.json(
      { error: "Could not change the availability." },
      { status: 500 },
    );
  }
}
