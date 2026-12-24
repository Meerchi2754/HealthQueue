import { Gender } from "@/prisma/generated/prisma/enums";

type PaymentArgs = {
  doctorId: number;
  slotTime: string;
  date: string;
  patientName: string;
  gender: Gender;
  onBooked: () => void;
  /** The payment went through but the slot was lost */
  onRefund: () => void;
  onError: (message: string) => void;
};

const loadScript = () =>
  new Promise<boolean>((resolve) => {
    if ((window as any).Razorpay) return resolve(true);

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => {
      script.remove();
      resolve(false);
    };
    document.body.appendChild(script);
  });

export const useRazorpay = () => {
  const initiatePayment = async ({
    onBooked,
    onRefund,
    onError,
    ...booking
  }: PaymentArgs) => {
    try {
      if (!(await loadScript())) {
        onError("Could not load the payment window. Please try again.");
        return;
      }

      // Reserves the slot and creates the order
      const res = await fetch("/api/payment/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(booking),
      });
      const order = await res.json();
      if (!res.ok) {
        onError(order.error ?? "Could not start the payment.");
        return;
      }

      const rzp = new (window as any).Razorpay({
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: order.amount,
        currency: order.currency,
        order_id: order.orderId,
        prefill: order.prefill,
        name: "HEALTHQUEUE",
        description: "Appointment Center",
        // Close the window before the reserved slot is released
        timeout: Math.max(30, order.secondsLeft - 30),
        handler: async (response: any) => {
          try {
            const verify = await fetch("/api/payment/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
              }),
            });
            const data = await verify.json();
            if (!verify.ok) throw new Error(data.error);
            if (data.result === "refund") onRefund();
            else onBooked();
          } catch (error) {
            console.error("Payment verification error:", error);
            onError(
              "Your payment went through, but we could not confirm the booking yet. Please don't pay again. Check your history in a few minutes.",
            );
          }
        },
        modal: {
          // Razorpay lets the patient retry a failed payment in its own window
          ondismiss: () =>
            onError(
              "The payment was not completed. Your time is held for a few more minutes, so you can try again.",
            ),
        },
        theme: { color: "#1d4ed8" },
      });
      rzp.open();
    } catch (error) {
      console.error("Payment error:", error);
      onError("Could not reach the server. Please try again.");
    }
  };

  return { initiatePayment };
};
