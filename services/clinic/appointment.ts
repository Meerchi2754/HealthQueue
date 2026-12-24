import prisma from "@/lib/prisma";
import { syncRecentPayments } from "@/services/payment/syncPayments";
import { releaseExpiredHolds } from "@/services/users/slotHold";

export async function getAppointments() {
  await releaseExpiredHolds();
  await syncRecentPayments();
  const response = await prisma.appointment.findMany({
    include: {
      patient: {
        select: {
          phonenumber: true,
        },
      },
      payment: {
        select: {
          amount: true,
          razorpayPaymentId: true,
        },
      },
      doctor: {
        select: {
          name: true,
        },
      },
    },
    omit: {
      usersId: true,
      patientId: true,
    },
    orderBy: {
      date: "asc",
    },
  });
  return response;
}
