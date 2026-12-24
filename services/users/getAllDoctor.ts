import prisma from "@/lib/prisma";
export async function getAllDoctor() {
  const res = await prisma.users.findMany({
    where: {
      role: "DOCTOR",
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
