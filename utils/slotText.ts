/** 9 becomes "9 AM" and 15 becomes "3 PM". */
export function hourText(hour: number) {
  return `${hour % 12 || 12} ${hour % 24 < 12 ? "AM" : "PM"}`;
}

/** The text a slot is stored as, such as "15:00 - 16:00". */
export function slotValue(hour: number) {
  return `${hour}:00 - ${hour + 1}:00`;
}

/** Turns a stored slot into text such as "3 PM to 4 PM". */
export function slotText(slot: string) {
  const hour = parseInt(slot, 10);
  return slot === slotValue(hour)
    ? `${hourText(hour)} to ${hourText(hour + 1)}`
    : slot;
}
