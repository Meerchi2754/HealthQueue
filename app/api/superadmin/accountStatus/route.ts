import {
  accountErrorResponse,
  setAccountActive,
} from "@/services/superadmin/accounts";
import { getSuperAdmin } from "@/utils/superAdmin";
import { accountStatusSchema } from "@/validation/accountSchema";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  if (!(await getSuperAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsed = accountStatusSchema.safeParse(
    await req.json().catch(() => null),
  );
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  try {
    if (!(await setAccountActive(parsed.data.id, parsed.data.isActive))) {
      return NextResponse.json(
        { error: "Account not found." },
        { status: 404 },
      );
    }
    return NextResponse.json({ data: parsed.data });
  } catch (error) {
    return accountErrorResponse(error);
  }
}
