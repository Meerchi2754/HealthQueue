import { doctorSaveError, updateDoctor } from "@/services/clinic/saveDoctor";
import { getClinicUser } from "@/utils/getClinicUser";
import { updateDoctorSchema } from "@/validation/doctorFormSchema";
import { NextRequest, NextResponse } from "next/server";

//UPDATE DOCTOR DETAILS
export async function PATCH(req: NextRequest) {
  const clinic = await getClinicUser();
  if (!clinic) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const result = updateDoctorSchema.safeParse(
    await req.json().catch(() => null),
  );
  if (!result.success) {
    return NextResponse.json(
      { message: result.error.flatten().fieldErrors },
      { status: 400 },
    );
  }

  try {
    const doctor = await updateDoctor(result.data, clinic.id);
    return NextResponse.json({ data: doctor }, { status: 200 });
  } catch (error) {
    const { status, body } = doctorSaveError(error);
    return NextResponse.json(body, { status });
  }
}
