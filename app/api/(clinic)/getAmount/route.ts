import { getClinicUser } from "@/utils/getClinicUser";
import { revenueConfirm } from "@/services/clinic/revenueConfirm";
import { NextResponse } from "next/server";

export async function GET() {
  if (!(await getClinicUser())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const revenue = await revenueConfirm();
    return NextResponse.json({ data: revenue }, { status: 200 });
  } catch (error) {
    console.error("Could not load the revenue:", error);
    return NextResponse.json(
      { error: "Could not load the revenue." },
      { status: 500 },
    );
  }
}
