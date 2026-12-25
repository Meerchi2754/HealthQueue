import { createToken } from "@/lib/jwt";
import prisma from "@/lib/prisma";
import {
  clearLoginAttempts,
  LOCK_MINUTES,
  startLoginAttempt,
} from "@/services/users/loginAttempts";
import { blockBots } from "@/utils/blockBots";
import { clientIp } from "@/utils/clientIp";
import { loginSchema } from "@/validation/loginFormSchema";
import bcrypt from "bcryptjs";
import { NextRequest, NextResponse } from "next/server";

// Compared against when the email is unknown, so both cases take equally long
const unknownUserHash = bcrypt.hash("no such user", 10);

export async function POST(req: NextRequest) {
  const blocked = await blockBots();
  if (blocked) return blocked;

  try {
    const body = await req.json().catch(() => null);
    const validationResult = loginSchema.safeParse(body);
    if (!validationResult.success) {
      return NextResponse.json(
        {
          message: validationResult.error.flatten().fieldErrors,
        },
        { status: 400 },
      );
    }
    const { email, password } = validationResult.data;
    const ip = clientIp(req);

    if (!(await startLoginAttempt(email, ip))) {
      return NextResponse.json(
        {
          error: `Too many attempts. Please try again in ${LOCK_MINUTES} minutes.`,
        },
        { status: 429 },
      );
    }

    const user = await prisma.users.findUnique({ where: { email } });
    const isMatch = await bcrypt.compare(
      password,
      user?.password ?? (await unknownUserHash),
    );
    if (!user || !isMatch) {
      return NextResponse.json(
        { error: "Wrong email or password." },
        { status: 401 },
      );
    }
    await clearLoginAttempts(email, ip);
    // Only said after the right password, so strangers cannot find it out
    if (!user.isActive) {
      return NextResponse.json(
        { error: "This account has been deactivated. Please contact support." },
        { status: 403 },
      );
    }

    const token = createToken({
      id: user.id,
      email: user.email,
      role: user.role,
    });

    const res = NextResponse.json(
      {
        message: "Login Successful",
        data: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      },
      { status: 200 },
    );

    res.cookies.set("token", token, {
      httpOnly: true,
      maxAge: 60 * 60 * 7,
      path: "/",
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
    });

    return res;
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json(
      { error: "Could not log in. Please try again." },
      { status: 500 },
    );
  }
}
