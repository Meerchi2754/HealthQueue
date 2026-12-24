import AvailabilitySwitch from "@/component/doctor/AvailabilitySwitch";
import DaySchedule, { GENDER } from "@/component/doctor/DaySchedule";
import DoctorHeader from "@/component/doctor/DoctorHeader";
import VisitStatus from "@/component/doctor/VisitStatus";
import {
  getDoctorAppointments,
  getDoctorProfile,
} from "@/services/doctor/doctorPortal";
import { clinicToday, slotStart } from "@/utils/clinicTime";
import { dayText } from "@/utils/dayText";
import { formatDate } from "@/utils/formatDate";
import { getUserWithRole } from "@/utils/getUserWithRole";
import { slotText } from "@/utils/slotText";
import { worksOn } from "@/utils/worksOn";
import Link from "next/link";
import { redirect } from "next/navigation";

const countText = (count: number) =>
  `${count} ${count === 1 ? "patient" : "patients"}`;

export default async function DoctorHome() {
  const user = await getUserWithRole("DOCTOR");
  if (!user) redirect("/login");

  const [profile, visits] = await Promise.all([
    getDoctorProfile(user.id),
    getDoctorAppointments(user.id),
  ]);
  if (!profile) redirect("/login");

  const today = clinicToday();
  const details = profile.doctorDetails;
  const todayVisits = visits.filter((v) => v.date === today);
  const laterDates = [
    ...new Set(visits.filter((v) => v.date !== today).map((v) => v.date)),
  ];
  // The list is in time order, so this is the first one still to come
  const next = visits.find(
    (v) => slotStart(v.date, parseInt(v.slotTime, 10)) > Date.now(),
  );

  const worksToday = details !== null && worksOn(details, today);
  const openHours: number[] = [];
  if (worksToday && details.startTime !== null && details.endTime !== null) {
    for (let hour = details.startTime; hour < details.endTime; hour++) {
      openHours.push(hour);
    }
  }

  return (
    <main className="text-slate-900">
      <DoctorHeader
        name={profile.name}
        text={`${formatDate(today)}. ${
          todayVisits.length > 0
            ? `${countText(todayVisits.length)} today.`
            : "No patients today."
        }`}
      >
        {details ? (
          <AvailabilitySwitch initial={Boolean(details.isAvailable)} />
        ) : (
          <p className="rounded-2xl bg-amber-50 px-6 py-4 text-amber-900">
            Your hours and fee are not set up yet, so patients cannot book you.{" "}
            <Link
              href="/doctor/account"
              className="font-medium underline underline-offset-4"
            >
              Add them now
            </Link>
          </p>
        )}
      </DoctorHeader>

      <div className="mx-auto grid max-w-6xl items-start gap-12 px-4 py-10 sm:px-6 lg:grid-cols-[1.5fr_1fr]">
        {/* On small screens the next patient comes before the full day */}
        <section className="lg:order-2">
          <div className="rounded-2xl bg-blue-700 p-6 text-white">
            <h2 className="font-medium text-blue-100">Next patient</h2>
            {next ? (
              <>
                <p className="mt-3 text-2xl font-bold tracking-tight break-words">
                  {next.patientName}
                </p>
                <p className="text-blue-100">{GENDER[next.gender]}</p>
                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-blue-500 pt-4">
                  <p className="font-medium tabular-nums">
                    {dayText(next.date)}, {slotText(next.slotTime)}
                  </p>
                  <VisitStatus status={next.status} />
                </div>
              </>
            ) : (
              <p className="mt-3 text-lg">Nobody is booked yet.</p>
            )}
          </div>

          <h2 className="mt-10 mb-4 text-xl font-bold">Coming days</h2>
          {laterDates.length === 0 ? (
            <p className="rounded-2xl border border-slate-200 px-6 py-6 text-slate-600">
              Nothing is booked after today.
            </p>
          ) : (
            <div className="divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white">
              {laterDates.map((date, index) => {
                const dayVisits = visits.filter((v) => v.date === date);
                return (
                  <details key={date} open={index === 0} className="group">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-blue-700 [&::-webkit-details-marker]:hidden">
                      <span className="font-medium">{dayText(date)}</span>
                      <span className="flex items-center gap-3 text-sm text-slate-600">
                        {countText(dayVisits.length)}
                        <span
                          aria-hidden="true"
                          className="text-xl leading-none text-blue-700 transition-transform group-open:rotate-45 motion-reduce:transition-none"
                        >
                          +
                        </span>
                      </span>
                    </summary>
                    <ul className="px-5 pb-2">
                      {dayVisits.map((visit) => (
                        <li
                          key={visit.id}
                          className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-slate-100 py-3"
                        >
                          <div className="min-w-0">
                            <p className="font-medium break-words">
                              {visit.patientName}
                            </p>
                            <p className="text-sm text-slate-600 tabular-nums">
                              {slotText(visit.slotTime)}, {GENDER[visit.gender]}
                            </p>
                          </div>
                          <VisitStatus status={visit.status} />
                        </li>
                      ))}
                    </ul>
                  </details>
                );
              })}
            </div>
          )}
        </section>

        <section className="lg:order-1">
          <div className="mb-4 flex flex-wrap items-baseline justify-between gap-3">
            <h2 className="text-xl font-bold">Today</h2>
            {details && (
              <Link
                href="/doctor/account?tab=availability"
                className="font-medium text-blue-700 underline-offset-4 hover:underline"
              >
                Change days off
              </Link>
            )}
          </div>
          {details && !worksToday && (
            <p className="mb-4 rounded-2xl bg-slate-100 px-6 py-4 text-slate-700">
              Today is a day off, so patients cannot book it.
            </p>
          )}
          {openHours.length > 0 || todayVisits.length > 0 ? (
            <DaySchedule
              date={today}
              visits={todayVisits}
              openHours={openHours}
            />
          ) : (
            <p className="rounded-2xl border border-slate-200 px-6 py-8 text-slate-600">
              You have no appointments today.
            </p>
          )}
        </section>
      </div>
    </main>
  );
}
