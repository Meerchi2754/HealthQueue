import { createDoctor, doctorSaveError } from "@/services/clinic/saveDoctor";
import { getClinicUser } from "@/utils/getClinicUser";
import { createDoctorSchema } from "@/validation/doctorFormSchema";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const clinic = await getClinicUser();
  if (!clinic) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const result = createDoctorSchema.safeParse(
    await req.json().catch(() => null),
  );
  if (!result.success) {
    return NextResponse.json(
      { message: result.error.flatten().fieldErrors },
      { status: 400 },
    );
  }

  try {
    const doctor = await createDoctor(result.data, clinic.id);
    return NextResponse.json({ data: doctor }, { status: 201 });
  } catch (error) {
    const { status, body } = doctorSaveError(error);
    return NextResponse.json(body, { status });
  }
}
