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

// Same rules as scripts/createSuperAdmin.ts. bcrypt reads 72 bytes at most
const superAdminPassword = z
  .string()
  .min(12, { message: "Use at least 12 characters." })
  .refine((password) => new TextEncoder().encode(password).length <= 72, {
    message: "This password is too long.",
  });

export const createSuperAdminSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, { message: "Use at least 2 characters." })
    .max(60, { message: "Use 60 characters or fewer." }),
  email: emailField("Enter a valid email."),
  password: superAdminPassword,
});

export const changeSuperAdminPasswordSchema = z
  .object({
    currentPassword: z
      .string()
      .min(1, { message: "Enter your current password." }),
    newPassword: superAdminPassword,
  })
  .refine((d) => d.newPassword !== d.currentPassword, {
    message: "Choose a password you are not using now.",
    path: ["newPassword"],
  });

export const addDoctorSchema = createDoctorSchema.and(
  z.object({ clinicId: id }),
);

export const accountStatusSchema = z.object({ id, isActive: z.boolean() });

export const accountIdSchema = z.object({ id });

export type AccountFormErrors = Partial<
  Record<keyof z.infer<typeof createClinicSchema>, string[]>
>;
