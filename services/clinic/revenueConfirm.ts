import prisma from "@/lib/prisma";
import { ofClinic } from "@/utils/ofClinic";

/** The clinic's money from paid bookings that were not cancelled, in rupees. */
export async function revenueConfirm(clinicId: number) {
  const kept = {
    paymentStatus: "PAID",
    status: { not: "REJECTED" },
    ...ofClinic(clinicId),
  } as const;
  const [online, cash] = await Promise.all([
    prisma.payment.aggregate({
      _sum: { amount: true },
      where: { status: "PAID", appointment: kept },
    }),
    prisma.appointment.aggregate({
      _sum: { cashAmount: true },
      where: { paymentMethod: "cash", ...kept },
    }),
  ]);
  // Amounts are stored in paise
  return {
    online: (online._sum.amount ?? 0) / 100,
    cash: (cash._sum.cashAmount ?? 0) / 100,
  };
}
