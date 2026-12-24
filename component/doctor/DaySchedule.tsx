import VisitStatus from "@/component/doctor/VisitStatus";
import { getDoctorAppointments } from "@/services/doctor/doctorPortal";
import { slotStart } from "@/utils/clinicTime";
import { hourText } from "@/utils/slotText";

type Visit = Awaited<ReturnType<typeof getDoctorAppointments>>[number];

const HOUR = 60 * 60 * 1000;

/** Today hour by hour, with booked and free times. */
export default function DaySchedule({
  date,
  visits,
  openHours,
}: {
  date: string;
  visits: Visit[];
  /** The hours the doctor works on this date */
  openHours: number[];
}) {
  const visitAt = new Map(visits.map((v) => [parseInt(v.slotTime, 10), v]));
  // Visits can fall outside the current hours if the hours were changed later
  const hours = [...new Set([...openHours, ...visitAt.keys()])].sort(
    (a, b) => a - b,
  );
  const now = Date.now();

  return (
    <ol className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
      {hours.map((hour) => {
        const visit = visitAt.get(hour);
        const start = slotStart(date, hour);
        const isOver = start + HOUR <= now;
        const isNow = start <= now && !isOver;
        return (
          <li
            key={hour}
            className={`grid grid-cols-[5.5rem_minmax(0,1fr)] items-center border-b border-slate-200 last:border-b-0 ${
              isNow ? "bg-blue-50" : ""
            }`}
          >
            <div className="self-stretch border-r border-slate-200 px-4 py-4 text-right">
              <p
                className={`font-medium tabular-nums ${
                  isOver ? "text-slate-500" : ""
                }`}
              >
                {hourText(hour)}
              </p>
              {isNow && (
                <p className="text-sm font-medium text-blue-700">Now</p>
              )}
            </div>
            {visit ? (
              <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-5 py-4">
                <div className="min-w-0">
                  <p
                    className={`font-medium break-words ${
                      isOver ? "text-slate-600" : ""
                    }`}
                  >
                    {visit.patientName}
                  </p>
                  <p className="text-sm text-slate-600">
                    {GENDER[visit.gender]}
                  </p>
                </div>
                <VisitStatus status={visit.status} />
              </div>
            ) : (
              <p className="px-5 py-4 text-slate-500">
                {isOver ? "No appointment" : "Free"}
              </p>
            )}
          </li>
        );
      })}
    </ol>
  );
}

export const GENDER = {
  MALE: "Male",
  FEMALE: "Female",
  OTHER: "Other",
  preferNotToSay: "Gender not given",
};
