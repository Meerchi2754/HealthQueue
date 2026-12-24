import prisma from "@/lib/prisma";
import { getUserWithRole } from "@/utils/getUserWithRole";
import { profileSchema } from "@/validation/profileFormSchema";
import { NextRequest, NextResponse } from "next/server";

export async function PATCH(req: NextRequest) {
  const user = await getUserWithRole("PATIENT");
  if (!user) {
    return NextResponse.json({ error: "Please log in again." }, { status: 401 });
  }

  const parsed = profileSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { message: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  }

  try {
    await prisma.users.update({ where: { id: user.id }, data: parsed.data });
    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    console.error("Error saving profile:", error);
    return NextResponse.json(
      { error: "Could not save your details. Please try again." },
      { status: 500 },
    );
  }
}
