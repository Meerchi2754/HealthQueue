import prisma from "@/lib/prisma";
import {
  clearLoginAttempts,
  LOCK_MINUTES,
  startLoginAttempt,
} from "@/services/users/loginAttempts";
import { clientIp } from "@/utils/clientIp";
import { getUserWithRole } from "@/utils/getUserWithRole";
import { changePasswordSchema } from "@/validation/passwordFormSchema";
import bcrypt from "bcryptjs";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const session = await getUserWithRole("DOCTOR", "PATIENT");
  if (!session) {
    return NextResponse.json({ error: "Please log in again." }, { status: 401 });
  }

  const parsed = changePasswordSchema.safeParse(
    await req.json().catch(() => null),
  );
  if (!parsed.success) {
    return NextResponse.json(
      { message: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  }

  try {
    const user = await prisma.users.findUnique({ where: { id: session.id } });
    if (!user) {
      return NextResponse.json(
        { error: "Please log in again." },
        { status: 401 },
      );
    }

    // Same limit as login, so an open session cannot be used to guess it
    const ip = clientIp(req);
    if (!(await startLoginAttempt(user.email, ip))) {
      return NextResponse.json(
        {
          error: `Too many attempts. Please try again in ${LOCK_MINUTES} minutes.`,
        },
        { status: 429 },
      );
    }
    if (!(await bcrypt.compare(parsed.data.currentPassword, user.password))) {
      return NextResponse.json(
        { message: { currentPassword: ["This is not your password."] } },
        { status: 400 },
      );
    }

    await prisma.users.update({
      where: { id: user.id },
      data: { password: await bcrypt.hash(parsed.data.newPassword, 10) },
    });
    await clearLoginAttempts(user.email, ip);
    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    console.error("Error changing password:", error);
    return NextResponse.json(
      { error: "Could not change the password. Please try again." },
      { status: 500 },
    );
  }
}
