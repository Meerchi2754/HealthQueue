import prisma from "@/lib/prisma";
import {
  clearLoginAttempts,
  LOCK_MINUTES,
  startLoginAttempt,
} from "@/services/users/loginAttempts";
import { clientIp } from "@/utils/clientIp";
import { getSuperAdmin } from "@/utils/superAdmin";
import { changeSuperAdminPasswordSchema } from "@/validation/accountSchema";
import bcrypt from "bcryptjs";
import { NextRequest, NextResponse } from "next/server";

/** Changes the password of the superadmin who is logged in, and no one else's. */
export async function POST(req: NextRequest) {
  const session = await getSuperAdmin();
  if (!session) {
    return NextResponse.json({ error: "Please log in again." }, { status: 401 });
  }

  const parsed = changeSuperAdminPasswordSchema.safeParse(
    await req.json().catch(() => null),
  );
  if (!parsed.success) {
    return NextResponse.json(
      { message: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  }

  try {
    const admin = await prisma.superAdmin.findUnique({
      where: { id: session.id },
    });
    if (!admin) {
      return NextResponse.json(
        { error: "Please log in again." },
        { status: 401 },
      );
    }

    // Shares the login's limit, so an open session cannot be used to guess it
    const attemptKey = `superadmin:${admin.email}`;
    const ip = clientIp(req);
    if (!(await startLoginAttempt(attemptKey, ip))) {
      return NextResponse.json(
        {
          error: `Too many attempts. Please try again in ${LOCK_MINUTES} minutes.`,
        },
        { status: 429 },
      );
    }
    if (!(await bcrypt.compare(parsed.data.currentPassword, admin.password))) {
      return NextResponse.json(
        { message: { currentPassword: ["This is not your password."] } },
        { status: 400 },
      );
    }

    await prisma.superAdmin.update({
      where: { id: admin.id },
      data: { password: await bcrypt.hash(parsed.data.newPassword, 10) },
    });
    await clearLoginAttempts(attemptKey, ip);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error changing the superadmin password:", error);
    return NextResponse.json(
      { error: "Could not change the password. Please try again." },
      { status: 500 },
    );
  }
}
