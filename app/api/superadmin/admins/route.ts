import {
  accountErrorResponse,
  changeSuperAdmin,
  createSuperAdmin,
} from "@/services/superadmin/accounts";
import { getSuperAdmin } from "@/utils/superAdmin";
import {
  accountIdSchema,
  accountStatusSchema,
  createSuperAdminSchema,
} from "@/validation/accountSchema";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  if (!(await getSuperAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsed = createSuperAdminSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { message: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  }

  try {
    const account = await createSuperAdmin(parsed.data);
    return NextResponse.json({ data: account }, { status: 201 });
  } catch (error) {
    return accountErrorResponse(error);
  }
}

async function change(
  id: number,
  update: Parameters<typeof changeSuperAdmin>[2],
) {
  const admin = await getSuperAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (admin.id === id) {
    return NextResponse.json(
      { error: "You cannot pause or delete your own access." },
      { status: 400 },
    );
  }

  try {
    if (!(await changeSuperAdmin(admin.id, id, update))) {
      return NextResponse.json(
        { error: "Superadmin not found." },
        { status: 404 },
      );
    }
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Could not change the superadmin:", error);
    return NextResponse.json(
      { error: "Could not change the superadmin. Please try again." },
      { status: 500 },
    );
  }
}

/** Pauses or resumes someone's access. */
export async function PATCH(req: NextRequest) {
  const parsed = accountStatusSchema.safeParse(
    await req.json().catch(() => null),
  );
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  return change(parsed.data.id, { isActive: parsed.data.isActive });
}

/** Deletes someone for good. */
export async function DELETE(req: NextRequest) {
  const parsed = accountIdSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  return change(parsed.data.id, "delete");
}
