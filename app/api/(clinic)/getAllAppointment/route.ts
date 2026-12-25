import { getClinicUser } from "@/utils/getClinicUser";
import { getAppointments } from "@/services/clinic/appointment"
import { NextResponse } from "next/server";

export async function GET() {
  const clinic = await getClinicUser();
  if (!clinic) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const getAllAppointment = await getAppointments(clinic.id);
    if (!getAllAppointment) {
      return NextResponse.json(
        { message: "Failed to Fetch Appointment" },
        { status: 400 },
      );
    }
    return NextResponse.json({ data: getAllAppointment }, { status: 200 });
  } catch (error) {
    console.error("Could not load the appointments:", error);
    return NextResponse.json(
      { error: "Could not load the appointments." },
      { status: 500 },
    );
  }
}
