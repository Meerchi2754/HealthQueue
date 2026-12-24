import { markCashPaid } from "@/services/clinic/payments";
import { bookingErrorResponse } from "@/utils/bookingError";
import { getClinicUser } from "@/utils/getClinicUser";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const paidSchema = z.object({ id: z.number().int().positive() });

export async function POST(req: NextRequest) {
  if (!(await getClinicUser())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsed = paidSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  try {
    await markCashPaid(parsed.data.id);
    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    return bookingErrorResponse(
      error,
      "Could not record the payment. Please try again.",
    );
  }
}
