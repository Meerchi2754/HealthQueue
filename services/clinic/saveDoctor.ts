import prisma from "@/lib/prisma";
import { clinicToday } from "@/utils/clinicTime";
import {
  CreateDoctorInput,
  UpdateDoctorInput,
} from "@/validation/doctorFormSchema";
import bcrypt from "bcryptjs";

function toDetails(input: CreateDoctorInput | UpdateDoctorInput) {
  const { speciality, degree, fees, startTime, endTime, isAvailable } = input;
  const today = clinicToday();
  return {
    speciality,
    degree,
    fees,
    startTime,
    endTime,
    isAvailable,
    timeSlot: `${startTime}:00-${endTime}:00`,
    workingDays: input.workingDays,
    // Dates that have passed are no longer needed
    daysOff: input.daysOff?.filter((date) => date >= today),
  };
}

export async function createDoctor(input: CreateDoctorInput, clinicId: number) {
  return prisma.users.create({
    data: {
      name: input.name,
      email: input.email,
      phonenumber: input.phonenumber || null,
      password: await bcrypt.hash(input.password, 10),
      role: "DOCTOR",
      doctorDetails: { create: { ...toDetails(input), clinicId } },
    },
    select: { id: true },
  });
}

export async function updateDoctor(input: UpdateDoctorInput, clinicId: number) {
  const details = toDetails(input);
  return prisma.users.update({
    // Only this clinic's own doctors, never patients or clinic accounts
    where: {
      id: input.doctorId,
      role: "DOCTOR",
      doctorDetails: { clinicId },
    },
    data: {
      name: input.name,
      email: input.email,
      phonenumber: input.phonenumber || null,
      doctorDetails: { update: details },
    },
    select: { id: true },
  });
}

/** Turns a Prisma error into a message that is safe to show. */
export function doctorSaveError(error: unknown) {
  const code = (error as { code?: string } | null)?.code;
  if (code === "P2002") {
    return {
      status: 409,
      body: { message: { email: ["This email already has an account."] } },
    };
  }
  if (code === "P2025") {
    return { status: 404, body: { error: "Doctor not found." } };
  }
  console.error("Error saving doctor:", error);
  return { status: 500, body: { error: "Could not save the doctor." } };
}
