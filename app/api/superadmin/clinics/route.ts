import {
  accountErrorResponse,
  createAccount,
} from "@/services/superadmin/accounts";
import { getSuperAdmin } from "@/utils/superAdmin";
import { createClinicSchema } from "@/validation/accountSchema";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  if (!(await getSuperAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsed = createClinicSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { message: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  }

  try {
    const account = await createAccount("CLINIC", parsed.data);
    return NextResponse.json({ data: account }, { status: 201 });
  } catch (error) {
    return accountErrorResponse(error);
  }
}
