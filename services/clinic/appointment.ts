import prisma from "@/lib/prisma";
import { syncRecentPayments } from "@/services/payment/syncPayments";
import { releaseExpiredHolds } from "@/services/users/slotHold";
import { ofClinic } from "@/utils/ofClinic";

export async function getAppointments(clinicId: number) {
  await releaseExpiredHolds();
  await syncRecentPayments();
  const response = await prisma.appointment.findMany({
    where: ofClinic(clinicId),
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
