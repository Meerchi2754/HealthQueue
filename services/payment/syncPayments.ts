import { getRazorpay } from "@/lib/razorpay";
import prisma from "@/lib/prisma";
import { confirmPayment } from "@/services/payment/confirmPayment";

const TIMEOUT_MS = 5000;
const RECHECK_MS = 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;
const MAX_ORDERS = 20;

/**
 * Asks Razorpay whether an order was paid, and records the payment if so. This
 * finds payments that neither the browser nor the webhook reported.
 */
export async function syncOrder(
  razorpayOrderId: string,
): Promise<"paid" | "unpaid" | "unreachable"> {
  let timer: NodeJS.Timeout | undefined;
  try {
    const { items } = await Promise.race([
      getRazorpay().orders.fetchPayments(razorpayOrderId),
      new Promise<never>((_, reject) => {
        timer = setTimeout(
          () => reject(new Error("Razorpay took too long to answer")),
          TIMEOUT_MS,
        );
      }),
    ]);
    const captured = items.filter((payment) => payment.status === "captured");
    for (const payment of captured) {
      await confirmPayment(razorpayOrderId, payment.id);
    }
    return captured.length > 0 ? "paid" : "unpaid";
  } catch (error) {
    console.error(`Could not check order ${razorpayOrderId}:`, error);
    return "unreachable";
  } finally {
    clearTimeout(timer);
  }
}

// So that reloading a page does not ask Razorpay about the same order each time
const lastChecked = new Map<string, number>();

/** Checks the unpaid orders of the last day, for one patient or for everyone. */
export async function syncRecentPayments(patientId?: number) {
  const now = Date.now();
  const unpaid = await prisma.payment.findMany({
    where: {
      status: { not: "PAID" },
      createdAt: { gte: new Date(now - DAY_MS) },
      appointment: { patientId },
    },
    select: { razorpayOrderId: true },
    orderBy: { createdAt: "desc" },
  });
  const due = unpaid
    .map((payment) => payment.razorpayOrderId)
    .filter((id) => now - (lastChecked.get(id) ?? 0) > RECHECK_MS)
    .slice(0, MAX_ORDERS);

  for (const [id, time] of lastChecked) {
    if (now - time > RECHECK_MS) lastChecked.delete(id);
  }
  due.forEach((id) => lastChecked.set(id, now));
  await Promise.all(due.map(syncOrder));
}
