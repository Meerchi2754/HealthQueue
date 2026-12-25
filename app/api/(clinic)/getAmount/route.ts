import { getClinicUser } from "@/utils/getClinicUser";
import { revenueConfirm } from "@/services/clinic/revenueConfirm";
import { NextResponse } from "next/server";

export async function GET() {
  const clinic = await getClinicUser();
  if (!clinic) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const revenue = await revenueConfirm(clinic.id);
    return NextResponse.json({ data: revenue }, { status: 200 });
  } catch (error) {
    console.error("Could not load the revenue:", error);
    return NextResponse.json(
      { error: "Could not load the revenue." },
      { status: 500 },
    );
  }
}
