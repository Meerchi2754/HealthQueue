import { z } from "zod";

export const PHONE = /^\+?[0-9 ()-]{7,20}$/;
export const PHONE_ERROR = "Enter a valid phone number.";

/** A patient's number with its country code, such as "+91 9876543210". */
export const patientPhone = z
  .string({ message: PHONE_ERROR })
  .trim()
  .regex(/^\+[1-9]\d{0,3} \d{4,14}$/, { message: PHONE_ERROR })
  .refine((phone) => phone.replace(/\D/g, "").length <= 15, {
    message: PHONE_ERROR,
  })
  .refine((phone) => !phone.startsWith("+91 ") || /^\+91 \d{10}$/.test(phone), {
    message: "Indian numbers have 10 digits.",
  });
