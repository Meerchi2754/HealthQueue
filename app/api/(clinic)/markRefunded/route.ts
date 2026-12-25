import { markExtraRefunded, markRefunded } from "@/services/clinic/payments";
import { bookingErrorResponse } from "@/utils/bookingError";
import { getClinicUser } from "@/utils/getClinicUser";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const refundSchema = z.object({
  id: z.number().int().positive(),
  /** Only for a second payment of the same booking */
  extraPaymentId: z.string().min(1).optional(),
});

export async function POST(req: NextRequest) {
  const clinic = await getClinicUser();
  if (!clinic) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsed = refundSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  try {
    const { id, extraPaymentId } = parsed.data;
    if (extraPaymentId) await markExtraRefunded(clinic.id, id, extraPaymentId);
    else await markRefunded(clinic.id, id);
    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    return bookingErrorResponse(
      error,
      "Could not record the refund. Please try again.",
    );
  }
}
