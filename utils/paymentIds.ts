// Payment.razorpayPaymentId normally holds one id. If Razorpay ever takes more
// than one payment for an order, the others follow it, separated by spaces.
// They must be refunded, and get this ending once the clinic has done that.
const REFUNDED = ":refunded";

export type ExtraPayment = { id: string; refunded: boolean };

export function readPaymentIds(stored: string | null | undefined) {
  const [main = null, ...others] = stored?.split(" ").filter(Boolean) ?? [];
  const extra: ExtraPayment[] = others.map((entry) => ({
    id: entry.replace(REFUNDED, ""),
    refunded: entry.endsWith(REFUNDED),
  }));
  return { main, extra };
}

export function writePaymentIds(main: string, extra: ExtraPayment[]) {
  return [
    main,
    ...extra.map(({ id, refunded }) => (refunded ? id + REFUNDED : id)),
  ].join(" ");
}
