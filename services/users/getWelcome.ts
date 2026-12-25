import prisma from "@/lib/prisma";
import { activeDoctor } from "@/utils/activeDoctor";
import { clinicToday, slotStart } from "@/utils/clinicTime";

const HOUR = 60 * 60 * 1000;
const DOCTORS_SHOWN = 3;

/** What a patient sees after logging in: their visits and some open doctors. */
export async function getWelcome(patientId: number) {
  const [patient, appointments, doctors] = await Promise.all([
    prisma.users.findUnique({
      where: { id: patientId },
      select: { name: true, phonenumber: true },
    }),
    prisma.appointment.findMany({
      where: {
        patientId,
        date: { gte: clinicToday() },
        status: { not: "REJECTED" },
        // An unpaid online booking is only a held slot, not a visit yet
        NOT: { paymentMethod: "online", paymentStatus: { not: "PAID" } },
      },
      select: {
        id: true,
        patientName: true,
        date: true,
        slotTime: true,
        status: true,
        doctor: {
          select: {
            name: true,
            doctorDetails: { select: { speciality: true } },
          },
        },
      },
    }),
    prisma.users.findMany({
      where: {
        role: "DOCTOR",
        doctorDetails: {
          ...activeDoctor,
          isAvailable: true,
          startTime: { not: null },
          endTime: { not: null },
          workingDays: { isEmpty: false },
        },
      },
      orderBy: { name: "asc" },
      take: DOCTORS_SHOWN,
      select: {
        id: true,
        name: true,
        doctorDetails: { select: { speciality: true, fees: true } },
      },
    }),
  ]);

  const startsAt = (a: { date: string; slotTime: string }) =>
    slotStart(a.date, parseInt(a.slotTime, 10));
  const visits = appointments
    // Slots last an hour, so a visit stays here until it is over
    .filter((a) => startsAt(a) + HOUR > Date.now())
    .sort((a, b) => startsAt(a) - startsAt(b));

  return { patient, visits, doctors };
}
