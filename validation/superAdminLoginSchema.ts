import { emailField } from "@/validation/emailField";
import { z } from "zod";

export const superAdminLoginSchema = z.object({
  email: emailField("Enter a valid email."),
  password: z
    .string({ message: "Enter your password." })
    .min(1, { message: "Enter your password." })
    .max(200, { message: "This password is too long." }),
});
