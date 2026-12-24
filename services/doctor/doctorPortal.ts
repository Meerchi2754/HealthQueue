import prisma from "@/lib/prisma";
import { clinicToday } from "@/utils/clinicTime";
import { Schedule } from "@/utils/worksOn";
import { OwnDetailsInput } from "@/validation/doctorFormSchema";

export async function getDoctorProfile(doctorId: number) {
  return prisma.users.findUnique({
    where: { id: doctorId, role: "DOCTOR" },
    select: {
      name: true,
      email: true,
      phonenumber: true,
      doctorDetails: {
        select: {
          speciality: true,
          degree: true,
          fees: true,
          startTime: true,
          endTime: true,
          isAvailable: true,
          workingDays: true,
          daysOff: true,
        },
      },
    },
  });
}

export async function updateOwnDetails(
  doctorId: number,
  input: OwnDetailsInput,
) {
  const { name, phonenumber, ...rest } = input;
  const details = {
    ...rest,
    timeSlot: `${rest.startTime}:00-${rest.endTime}:00`,
  };
  await prisma.users.update({
    where: { id: doctorId, role: "DOCTOR" },
    data: {
      name,
      phonenumber: phonenumber || null,
      doctorDetails: {
        upsert: {
          create: { ...details, isAvailable: false },
          update: details,
        },
      },
    },
  });
}

/** Returns false if the doctor has no details saved yet. */
export async function updateSchedule(doctorId: number, schedule: Schedule) {
  const today = clinicToday();
  const { count } = await prisma.doctorDetails.updateMany({
    where: { doctorId, user: { role: "DOCTOR" } },
    data: {
      workingDays: schedule.workingDays,
      // Dates that have passed are no longer needed
      daysOff: schedule.daysOff.filter((date) => date >= today),
    },
  });
  return count > 0;
}

/** The doctor's own visits from today on, in the order they take place. */
export async function getDoctorAppointments(doctorId: number) {
  const appointments = await prisma.appointment.findMany({
    where: {
      doctorId,
      date: { gte: clinicToday() },
      status: { not: "REJECTED" },
      // An unpaid online booking is only a held slot, not a visit yet
      NOT: { paymentMethod: "online", paymentStatus: { not: "PAID" } },
    },
    select: {
      id: true,
      patientName: true,
      gender: true,
      date: true,
      slotTime: true,
      status: true,
    },
  });
  // Slot times are text such as "9:00 - 10:00", so compare the hour as a number
  return appointments.sort(
    (a, b) =>
      a.date.localeCompare(b.date) ||
      parseInt(a.slotTime, 10) - parseInt(b.slotTime, 10),
  );
}
