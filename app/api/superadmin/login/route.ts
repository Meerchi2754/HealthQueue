import prisma from "@/lib/prisma";
import {
  clearLoginAttempts,
  LOCK_MINUTES,
  startLoginAttempt,
} from "@/services/users/loginAttempts";
import { blockBots } from "@/utils/blockBots";
import { clientIp } from "@/utils/clientIp";
import { createSuperAdminToken, SUPERADMIN_COOKIE } from "@/utils/superAdmin";
import { superAdminLoginSchema } from "@/validation/superAdminLoginSchema";
import bcrypt from "bcryptjs";
import { NextRequest, NextResponse } from "next/server";

// Compared against when the email is unknown, so both cases take equally long
const unknownUserHash = bcrypt.hash("no such user", 10);

export async function POST(req: NextRequest) {
  const blocked = await blockBots();
  if (blocked) return blocked;

  const parsed = superAdminLoginSchema.safeParse(
    await req.json().catch(() => null),
  );
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0].message },
      { status: 400 },
    );
  }
  const { email, password } = parsed.data;
  const ip = clientIp(req);
  // Counted apart from an ordinary account with the same email
  const attemptKey = `superadmin:${email}`;

  try {
    if (!(await startLoginAttempt(attemptKey, ip))) {
      return NextResponse.json(
        {
          error: `Too many attempts. Please try again in ${LOCK_MINUTES} minutes.`,
        },
        { status: 429 },
      );
    }

    const admin = await prisma.superAdmin.findUnique({ where: { email } });
    const isMatch = await bcrypt.compare(
      password,
      admin?.password ?? (await unknownUserHash),
    );
    if (!admin || !isMatch) {
      return NextResponse.json(
        { error: "Wrong email or password." },
        { status: 401 },
      );
    }
    await clearLoginAttempts(attemptKey, ip);
    if (!admin.isActive) {
      return NextResponse.json(
        { error: "Your access is paused. Please ask another superadmin." },
        { status: 403 },
      );
    }

    const res = NextResponse.json({ message: "Login successful" });
    res.cookies.set(SUPERADMIN_COOKIE, createSuperAdminToken(admin), {
      httpOnly: true,
      maxAge: 60 * 60 * 7,
      path: "/",
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
    });
    return res;
  } catch (error) {
    console.error("Superadmin login error:", error);
    return NextResponse.json(
      { error: "Could not log in. Please try again." },
      { status: 500 },
    );
  }
}
