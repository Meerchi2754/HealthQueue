import DetailsForm from "@/component/doctor/DetailsForm";
import ScheduleForm from "@/component/doctor/ScheduleForm";
import PasswordForm from "@/component/PasswordForm";
import ProfileCard, { COVER_PILL } from "@/component/ProfileCard";
import SettingsSection from "@/component/SettingsSection";
import Tabs from "@/component/Tabs";
import {
  getDoctorAppointments,
  getDoctorProfile,
} from "@/services/doctor/doctorPortal";
import { getVisitStats } from "@/services/users/getVisitStats";
import { clinicToday } from "@/utils/clinicTime";
import { formatDate } from "@/utils/formatDate";
import { getUserWithRole } from "@/utils/getUserWithRole";
import { worksOn } from "@/utils/worksOn";
import { redirect } from "next/navigation";

export default async function DoctorAccount({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const user = await getUserWithRole("DOCTOR");
  if (!user) redirect("/login");
  const [profile, visits, stats] = await Promise.all([
    getDoctorProfile(user.id),
    getDoctorAppointments(user.id),
    getVisitStats({ doctorId: user.id }),
  ]);
  if (!profile) redirect("/login");

  const { tab } = await searchParams;
  const today = clinicToday();
  const details = profile.doctorDetails;
  // Turning a day off keeps the appointments already booked on it
  const onDaysOff = details
    ? visits.filter((visit) => !worksOn(details, visit.date))
    : [];
  const affectedDates = [...new Set(onDaysOff.map((visit) => visit.date))];

  return (
    <main className="mx-auto grid max-w-6xl items-start gap-10 px-4 py-10 text-slate-900 sm:px-6 lg:grid-cols-[22rem_minmax(0,1fr)] lg:gap-14">
      <div className="mx-auto w-full max-w-md lg:sticky lg:top-6">
        <ProfileCard
          name={`Dr. ${profile.name}`}
          lines={[details?.speciality, profile.email].filter(
            (line) => line != null,
          )}
          appointmentsHref="/doctor"
          cover={
            <p className={COVER_PILL}>
              <span
                aria-hidden="true"
                className={`size-2.5 rounded-full ${
                  details?.isAvailable ? "bg-green-600" : "bg-slate-400"
                }`}
              />
              {details?.isAvailable ? "Taking bookings" : "Bookings off"}
            </p>
          }
          stats={[
            { label: "Upcoming", value: stats.upcoming },
            { label: "Visits", value: stats.visits },
            { label: "Patients", value: stats.patients },
          ]}
        />
      </div>
      <div className="min-w-0">
        <Tabs
          label="Account sections"
          initial={tab}
          tabs={[
            {
              id: "details",
              label: "Your details",
              content: (
                <SettingsSection
                  stacked
                  title="Your details"
                  text="Patients see your name, speciality, fee and free times when they book. You log in with your email, so only the clinic can change it."
                >
                  <DetailsForm
                    name={profile.name}
                    phonenumber={profile.phonenumber}
                    details={details}
                  />
                </SettingsSection>
              ),
            },
            {
              id: "availability",
              label: "Availability",
              content: (
                <SettingsSection
                  stacked
                  title="Availability"
                  text="Patients cannot book you on days that are off. To stop all new bookings at once, use the switch on your Appointments page."
                >
                  {details ? (
                    <>
                      {affectedDates.length > 0 && (
                        <div className="mb-8 rounded-xl bg-amber-50 px-5 py-4 text-amber-900">
                          <p className="font-medium">
                            You still have appointments on days that are off
                          </p>
                          <ul className="mt-1">
                            {affectedDates.map((date) => (
                              <li key={date}>
                                {formatDate(date)}:{" "}
                                {onDaysOff.filter((v) => v.date === date).length} booked
                              </li>
                            ))}
                          </ul>
                          <p className="mt-1">Ask the clinic to call these patients.</p>
                        </div>
                      )}
                      <ScheduleForm
                        initial={{
                          workingDays: details.workingDays,
                          daysOff: details.daysOff.filter((date) => date >= today),
                        }}
                        today={today}
                      />
                    </>
                  ) : (
                    <p className="text-slate-600">
                      Save your details first, then set your days here.
                    </p>
                  )}
                </SettingsSection>
              ),
            },
            {
              id: "password",
              label: "Password",
              content: (
                <SettingsSection
                  stacked
                  title="Password"
                  text="Enter your current password first, then choose a new one."
                >
                  <PasswordForm />
                </SettingsSection>
              ),
            },
          ]}
        />
      </div>
    </main>
  );
}
