import prisma from "@/lib/prisma";
import { registerSchema } from "@/validation/registerFormSchema";
import { blockBots } from "@/utils/blockBots";
import { isUniqueConflict } from "@/utils/bookingError";
import { getClinicUser } from "@/utils/getClinicUser";
import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const blocked = await blockBots();
  if (blocked) return blocked;

  try {
    const body = await req.json();
    const { role = "PATIENT" } = body;

    // Public sign-up is for patients. Only clinic staff can create other roles
    if (role !== "PATIENT" && !(await getClinicUser())) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const validationResult = registerSchema.safeParse(body);
    if (!validationResult.success) {
      return NextResponse.json(
        {
          message: validationResult.error.flatten().fieldErrors,
        },
        { status: 400 },
      );
    }
    const { email, name, password, phonenumber } = validationResult.data;
    const existingUser = await prisma.users.findUnique({
      where: { email },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: "User already exists" },
        { status: 400 },
      );
    }

    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);
    const response = await prisma.users.create({
      data: {
        name,
        email,
        password: hashedPassword,
        phonenumber,
        role: role,
      },
      omit: { password: true },
    });

    let initaliseDoctorDetails = null;
    if (role === "DOCTOR") {
      initaliseDoctorDetails = await prisma.doctorDetails.create({
        data: {
          doctorId: response.id,
          clinicId: (await getClinicUser())?.id,
        },
      });
      if (!initaliseDoctorDetails) {
        return NextResponse.json(
          { error: "Doctor Detail has not been created!" },
          { status: 400 },
        );
      }
    }

    return NextResponse.json({ data: response }, { status: 201 });
  } catch (error) {
    // Two sign-ups with the same email at the same moment
    if (isUniqueConflict(error)) {
      return NextResponse.json(
        { error: "User already exists" },
        { status: 400 },
      );
    }
    console.error("Register error:", error);
    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 },
    );
  }
}
