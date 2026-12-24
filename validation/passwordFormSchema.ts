import { registerSchema } from "@/validation/registerFormSchema";
import { z } from "zod";

export const changePasswordSchema = z
  .object({
    currentPassword: z
      .string()
      .trim()
      .min(1, { message: "Enter your current password." }),
    newPassword: registerSchema.shape.password,
  })
  .refine((d) => d.newPassword !== d.currentPassword, {
    message: "Choose a password you are not using now.",
    path: ["newPassword"],
  });

export type PasswordFormErrors = Partial<
  Record<
    keyof z.infer<typeof changePasswordSchema> | "repeatPassword",
    string[]
  >
>;
