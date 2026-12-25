import prisma from "@/lib/prisma";
import { Role } from "@/prisma/generated/prisma/enums";
import { isUniqueConflict } from "@/utils/bookingError";
import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";

export async function createAccount(
  role: Extract<Role, "CLINIC" | "PATIENT">,
  input: { name: string; email: string; phonenumber: string; password: string },
) {
  return prisma.users.create({
    data: {
      name: input.name,
      email: input.email,
      phonenumber: input.phonenumber || null,
      password: await bcrypt.hash(input.password, 10),
      role,
    },
    select: { id: true },
  });
}

/** Returns false if there is no such account. */
export async function setAccountActive(id: number, isActive: boolean) {
  const { count } = await prisma.users.updateMany({
    where: { id },
    data: { isActive },
  });
  return count > 0;
}

export function accountErrorResponse(error: unknown) {
  if (isUniqueConflict(error)) {
    return NextResponse.json(
      { message: { email: ["This email already has an account."] } },
      { status: 409 },
    );
  }
  console.error("Could not save the account:", error);
  return NextResponse.json(
    { error: "Could not save the account. Please try again." },
    { status: 500 },
  );
}
