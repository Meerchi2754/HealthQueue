import prisma from "@/lib/prisma";
import { activeDoctor } from "@/utils/activeDoctor";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const timeSlot = await prisma.doctorDetails.findMany({
    where: {
      ...activeDoctor,
      isAvailable: true,
    },
    select: {
      doctorId: true,
      speciality: true,
      fees: true,
      timeSlot: true,
      startTime: true,
      endTime: true,
      workingDays: true,
      daysOff: true,
      user: {
        select: {
          name: true,
        },
      },
    },
  });
  return NextResponse.json({ data: timeSlot }, { status: 200 });
}
