import { addDays, clinicToday } from "@/utils/clinicTime";
import { formatDate } from "@/utils/formatDate";

/** "Today", "Tomorrow", or a date such as "Thu, 24 Dec 2026". */
export function dayText(date: string) {
  const today = clinicToday();
  if (date === today) return "Today";
  return date === addDays(today, 1) ? "Tomorrow" : formatDate(date);
}
