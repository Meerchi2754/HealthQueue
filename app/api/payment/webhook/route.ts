import { confirmPayment } from "@/services/payment/confirmPayment";
import { isValidSignature } from "@/utils/razorpaySignature";
import { NextResponse, NextRequest } from "next/server";

/** Backup for the verify route, in case the patient closes the tab after paying. */
export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text();
    const signature = req.headers.get("x-razorpay-signature");

    if (!signature) {
      return NextResponse.json(
        { message: "Signature missing." },
        { status: 400 },
      );
    }
    if (
      !isValidSignature(
        rawBody,
        signature,
        process.env.RAZORPAY_WEBHOOK_SECRET!,
      )
    ) {
      return NextResponse.json(
        { message: "Invalid Signature" },
        { status: 400 },
      );
    }

    const body = JSON.parse(rawBody);

    // A failed attempt needs no action: the patient can retry the same order,
    // and the slot is released when its hold runs out
    if (body.event === "payment.captured") {
      const payment = body.payload?.payment?.entity;
      // Payments made outside this app have no order, or one we don't know
      if (payment?.order_id) {
        await confirmPayment(payment.order_id, payment.id);
      }
    }

    return NextResponse.json({ received: true }, { status: 200 });
  } catch (error) {
    // Razorpay sends the event again after a 500
    console.error("Webhook error:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 },
    );
  }
}
