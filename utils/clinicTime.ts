// Doctors' hours and stored dates are in India time, wherever the code runs
const CLINIC_TIME_ZONE = "Asia/Kolkata";
const CLINIC_UTC_OFFSET = "+05:30";

/** Today's date at the clinic, as YYYY-MM-DD like the stored dates. */
export function clinicToday() {
  // en-CA formats dates as YYYY-MM-DD
  return new Date().toLocaleDateString("en-CA", { timeZone: CLINIC_TIME_ZONE });
}

/** Moves a YYYY-MM-DD date forward by a number of days. */
export function addDays(date: string, days: number) {
  const moved = new Date(`${date}T00:00:00Z`);
  moved.setUTCDate(moved.getUTCDate() + days);
  return moved.toISOString().slice(0, 10);
}

/** The exact moment a slot starts, in milliseconds. */
export function slotStart(date: string, hour: number) {
  return new Date(
    `${date}T${String(hour).padStart(2, "0")}:00:00${CLINIC_UTC_OFFSET}`,
  ).getTime();
}
