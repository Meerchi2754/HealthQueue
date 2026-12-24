import { registerSchema } from "@/validation/registerFormSchema";
import { z } from "zod";

export const profileSchema = registerSchema.pick({
  name: true,
  phonenumber: true,
});

export type ProfileFormErrors = Partial<
  Record<keyof z.infer<typeof profileSchema>, string[]>
>;
