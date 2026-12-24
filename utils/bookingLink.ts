/**
 * Copies the chosen doctor and time from one address to another, so login can
 * return to them. Only these three values are kept, never a full address, so a
 * login link cannot send anyone to another site.
 */
export function withBooking(path: string, from: URLSearchParams) {
  const doctorId = from.get("doctorId");
  const slot = from.get("slot");
  const date = from.get("date");
  if (!doctorId || !slot || !date) return null;
  return `${path}?${new URLSearchParams({ doctorId, slot, date })}`;
}
