import { Gender } from "@/prisma/generated/prisma/enums";
import { z } from "zod";

export const bookingSchema = z.object({
  patientName: z
    .string()
    .trim()
    .min(2, { message: "Patient name must be between 2 and 60 characters" })
    .max(60, { message: "Patient name must be between 2 and 60 characters" }),
  doctorId: z.number().int().positive(),
  slotTime: z.string().regex(/^\d{1,2}:00 - \d{1,2}:00$/, {
    message: "Choose a valid time",
  }),
  date: z.iso.date({ message: "Choose a valid date" }),
  gender: z.enum(Gender),
});
