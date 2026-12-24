import prisma from "@/lib/prisma";

/** Returns empty details unless the id belongs to a doctor. */
export async function getDoctorName(id: number) {
  const name = await prisma.users.findUnique({
    where: {
      id: id,
      role: "DOCTOR",
    },
    select: {
      name: true,
    },
  });
  const doctorDetails = await prisma.doctorDetails.findUnique({
    where: {
      doctorId: id,
    },
    select: {
      fees: true,
      speciality: true,
    },
  });

  return {
    name: name?.name ?? null,
    fees: doctorDetails?.fees ?? null,
    speciality: doctorDetails?.speciality ?? null,
  };
}
