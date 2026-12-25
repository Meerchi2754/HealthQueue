import { getClinicUser } from "@/utils/getClinicUser";
import { getAllDoctor } from "@/services/users/getAllDoctor";
import { NextResponse } from "next/server";

export async function GET() {
  const clinic = await getClinicUser();
  if (!clinic) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const allDoctor = await getAllDoctor(clinic.id);
    if (!allDoctor) {
      return NextResponse.json(
        { message: "Error to fetch Doctor Details." },
        { status: 400 },
      );
    }
    return NextResponse.json({ data: allDoctor }, { status: 200 });
  } catch (error) {
    console.error("Could not load the doctors:", error);
    return NextResponse.json(
      { error: "Could not load the doctors." },
      { status: 500 },
    );
  }
}
