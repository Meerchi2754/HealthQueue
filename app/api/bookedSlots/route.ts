import prisma from "@/lib/prisma";
import { expiredHold } from "@/services/users/slotHold";
import { NextResponse } from "next/server";

/** Public list of taken slots. Never include patient details here. */
export async function GET() {
  try {
    const booked = await prisma.appointment.findMany({
      where: {
        status: { in: ["CONFIRMED", "PENDING"] },
        NOT: expiredHold(),
      },
      select: { doctorId: true, slotTime: true, date: true },
    });
    return NextResponse.json({ data: booked }, { status: 200 });
  } catch (error) {
    console.error("Error fetching booked slots:", error);
    return NextResponse.json(
      { error: "Failed to fetch booked slots" },
      { status: 500 },
    );
  }
}
