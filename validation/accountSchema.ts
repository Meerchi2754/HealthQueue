import { emailField } from "@/validation/emailField";
import { createDoctorSchema } from "@/validation/doctorFormSchema";
import { PHONE, PHONE_ERROR } from "@/validation/phoneField";
import { registerSchema } from "@/validation/registerFormSchema";
import { z } from "zod";

const id = z.number().int().positive();

export const createClinicSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, { message: "Enter the clinic's name." })
    .max(60, { message: "Use 60 characters or fewer." }),
  email: emailField("Enter a valid email."),
  phonenumber: z
    .string()
    .trim()
    .refine((phone) => phone === "" || PHONE.test(phone), {
      message: PHONE_ERROR,
    }),
  password: registerSchema.shape.password,
});

export const addDoctorSchema = createDoctorSchema.and(
  z.object({ clinicId: id }),
);

export const accountStatusSchema = z.object({ id, isActive: z.boolean() });

export type AccountFormErrors = Partial<
  Record<keyof z.infer<typeof createClinicSchema>, string[]>
>;
