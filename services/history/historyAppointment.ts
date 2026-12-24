import prisma from "@/lib/prisma";
import { syncRecentPayments } from "@/services/payment/syncPayments";
import { releaseExpiredHolds } from "@/services/users/slotHold";
export async function historyAppointment(userId: number) {
  await releaseExpiredHolds();
  await syncRecentPayments(userId);
  const response = await prisma.appointment.findMany({
    where: {
      patientId: userId,
    },
    include: {
      doctor: {
        select: {
          name: true,
        },
      },
    },
    omit: {
      gender: true,
      createdAt: true,
      usersId: true,
    },
  });
  return response;
}
