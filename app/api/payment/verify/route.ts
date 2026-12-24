import { confirmPayment } from "@/services/payment/confirmPayment";
import { isValidSignature } from "@/utils/razorpaySignature";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { razorpayOrderId, razorpayPaymentId, razorpaySignature } =
      await req.json();

    if (
      typeof razorpayOrderId !== "string" ||
      typeof razorpayPaymentId !== "string" ||
      typeof razorpaySignature !== "string" ||
      !isValidSignature(
        `${razorpayOrderId}|${razorpayPaymentId}`,
        razorpaySignature,
        process.env.RAZORPAY_KEY_SECRET!,
      )
    ) {
      return NextResponse.json({ error: "Invalid Signature" }, { status: 400 });
    }

    const result = await confirmPayment(
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
    );
    if (result === "unknown") {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }
    return NextResponse.json({ result }, { status: 200 });
  } catch (error) {
    console.error("Payment verification error:", error);
    return NextResponse.json(
      { error: "Could not confirm the payment" },
      { status: 500 },
    );
  }
}
