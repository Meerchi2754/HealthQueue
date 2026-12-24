import { z } from "zod";
import { emailField } from "@/validation/emailField";
import { PHONE, PHONE_ERROR } from "@/validation/phoneField";
import { registerSchema } from "@/validation/registerFormSchema";
import { scheduleSchema } from "@/validation/scheduleSchema";

const doctorFields = z.object({
  name: z
    .string()
    .trim()
    .min(2, { message: "Enter the doctor's name." })
    .max(60, { message: "Use 60 characters or fewer." }),
  email: emailField("Enter a valid email."),
  phonenumber: z
    .string()
    .trim()
    .refine((phone) => phone === "" || PHONE.test(phone), {
      message: PHONE_ERROR,
    }),
  speciality: z.string().trim().min(2, { message: "Enter a speciality." }),
  degree: z.array(z.string().trim().min(1)),
  fees: z
    .number({ message: "Enter the consultation fee." })
    .int({ message: "Use whole rupees." })
    .min(1, { message: "The fee must be at least ₹1." })
    .max(100000, { message: "The fee must be ₹1,00,000 or less." }),
  startTime: z.number().int().min(0).max(23),
  endTime: z.number().int().min(1).max(24),
  isAvailable: z.boolean(),
});

const endsAfterStart = (d: { startTime: number; endTime: number }) =>
  d.endTime > d.startTime;
const hoursError = {
  message: "Closing time must be after opening time.",
  path: ["endTime"],
};

export const createDoctorSchema = doctorFields
  .extend({
    ...scheduleSchema.shape,
    password: registerSchema.shape.password,
  })
  .refine(endsAfterStart, hoursError);

export const updateDoctorSchema = doctorFields
  .extend({
    // Left out when unchanged, so an open form cannot undo the doctor's edits
    ...scheduleSchema.partial().shape,
    doctorId: z.number().int().positive(),
  })
  .refine(endsAfterStart, hoursError);

/** What doctors change themselves. The email is their login, and bookings are
 * switched on and off on their Appointments page. */
export const ownDetailsSchema = doctorFields
  .omit({ email: true, isAvailable: true })
  .refine(endsAfterStart, hoursError);

export type OwnDetailsInput = z.infer<typeof ownDetailsSchema>;
export type CreateDoctorInput = z.infer<typeof createDoctorSchema>;
export type UpdateDoctorInput = z.infer<typeof updateDoctorSchema>;
export type DoctorFormErrors = Partial<
  Record<keyof CreateDoctorInput, string[]>
>;
