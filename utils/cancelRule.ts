import { slotStart } from "@/utils/clinicTime";

export const CANCEL_HOURS = 2;

/** Patients can cancel, with a full refund, up to this long before the visit. */
export function canCancel(date: string, slotTime: string) {
  const startsAt = slotStart(date, parseInt(slotTime, 10));
  return startsAt - Date.now() >= CANCEL_HOURS * 60 * 60 * 1000;
}
