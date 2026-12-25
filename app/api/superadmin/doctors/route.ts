import { createDoctor, doctorSaveError } from "@/services/clinic/saveDoctor";
import { getClinic } from "@/services/superadmin/platform";
import { getSuperAdmin } from "@/utils/superAdmin";
import { addDoctorSchema } from "@/validation/accountSchema";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  if (!(await getSuperAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsed = addDoctorSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { message: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  }
  const { clinicId, ...doctor } = parsed.data;

  try {
    if (!(await getClinic(clinicId))) {
      return NextResponse.json({ error: "Clinic not found." }, { status: 404 });
    }
    const created = await createDoctor(doctor, clinicId);
    return NextResponse.json({ data: created }, { status: 201 });
  } catch (error) {
    const { status, body } = doctorSaveError(error);
    return NextResponse.json(body, { status });
  }
}
