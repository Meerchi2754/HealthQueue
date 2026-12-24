export type Schedule = {
  /** Days of the week. 0 is Sunday, as in JavaScript dates */
  workingDays: number[];
  /** Single dates as YYYY-MM-DD */
  daysOff: string[];
};

/** Whether the doctor sees patients on this date (YYYY-MM-DD). */
export function worksOn(schedule: Schedule, date: string) {
  const weekday = new Date(`${date}T00:00:00Z`).getUTCDay();
  return (
    schedule.workingDays.includes(weekday) && !schedule.daysOff.includes(date)
  );
}
