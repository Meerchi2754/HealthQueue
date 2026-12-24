import prisma from "@/lib/prisma";
import { slotStart } from "@/utils/clinicTime";

const HOUR = 60 * 60 * 1000;

/**
 * Numbers for the profile card of a patient or a doctor. Cancelled bookings
 * don't count.
 */
export async function getVisitStats(
  person: { patientId: number } | { doctorId: number },
) {
  const appointments = await prisma.appointment.findMany({
    where: {
      ...person,
      status: { not: "REJECTED" },
      // An unpaid online booking is only a held slot, not a visit yet
      NOT: { paymentMethod: "online", paymentStatus: { not: "PAID" } },
    },
    select: {
      doctorId: true,
      patientId: true,
      patientName: true,
      date: true,
      slotTime: true,
      status: true,
    },
  });

  const isOver = (a: { date: string; slotTime: string }) =>
    slotStart(a.date, parseInt(a.slotTime, 10)) + HOUR <= Date.now();
  // Bookings the clinic never confirmed are not counted as visits
  const visits = appointments.filter(
    (a) => isOver(a) && a.status === "CONFIRMED",
  );

  return {
    upcoming: appointments.filter((a) => !isOver(a)).length,
    visits: visits.length,
    doctors: new Set(visits.map((a) => a.doctorId)).size,
    // One account can book for several people, so the name counts too
    patients: new Set(
      visits.map((a) => `${a.patientId} ${a.patientName.toLowerCase()}`),
    ).size,
  };
}
