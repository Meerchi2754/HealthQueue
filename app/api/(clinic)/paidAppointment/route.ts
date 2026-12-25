import { getClinicUser } from "@/utils/getClinicUser";
import prisma from "@/lib/prisma";
import { ofClinic } from "@/utils/ofClinic";
import { NextResponse } from "next/server";

export async function GET() {
  const clinic = await getClinicUser();
  if (!clinic) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const res = await prisma.appointment.findMany({
      where: {
        paymentStatus: "PAID",
        status: "CONFIRMED",
        ...ofClinic(clinic.id),
      },
      select: {
        id: true,
      },
    });
    return NextResponse.json(res);
  } catch (error) {
    console.error("Error fetching paid appointments:", error);
    return NextResponse.json(
      { error: "Failed to fetch paid appointments" },
      { status: 500 }
    );
  }
}
