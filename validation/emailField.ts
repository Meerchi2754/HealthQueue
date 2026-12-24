import { z } from "zod";

/** Stored in lowercase, so capitals never create a second account. */
export const emailField = (message: string) =>
  z.string({ message }).trim().toLowerCase().pipe(z.email({ message }));
