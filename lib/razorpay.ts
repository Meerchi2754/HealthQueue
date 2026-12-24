import Razorpay from "razorpay";

let client: Razorpay | undefined;

/** Created on first use, so the app also builds where the keys are not set. */
export function getRazorpay() {
  client ??= new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID!,
    key_secret: process.env.RAZORPAY_KEY_SECRET!,
  });
  return client;
}
