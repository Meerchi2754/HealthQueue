import prisma from "@/lib/prisma";

/** The doctors of one clinic, with their details. */
export async function getAllDoctor(clinicId: number) {
  const res = await prisma.users.findMany({
    where: {
      role: "DOCTOR",
      doctorDetails: { clinicId },
    },
    orderBy: { name: "asc" },
    select: {
      id: true,
      name: true,
      email: true,
      phonenumber: true,
      doctorDetails: {
        select: {
          doctorId: true,
          speciality: true,
          degree: true,
          fees: true,
          timeSlot: true,
          startTime: true,
          endTime: true,
          isAvailable: true,
          workingDays: true,
          daysOff: true,
        },
      },
    },
  });
  return res;
}
