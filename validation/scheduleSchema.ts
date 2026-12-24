import { z } from "zod";

export const MAX_DAYS_OFF = 100;

export const scheduleSchema = z.object({
  workingDays: z
    .array(z.number().int().min(0).max(6))
    .transform((days) => [...new Set(days)].sort()),
  daysOff: z
    .array(z.iso.date({ message: "Choose a valid date." }))
    .max(MAX_DAYS_OFF, {
      message: `You can add up to ${MAX_DAYS_OFF} days off.`,
    })
    .transform((dates) => [...new Set(dates)].sort()),
});
