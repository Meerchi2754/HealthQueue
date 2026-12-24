import Landing from "@/component/landing";
import { getWelcome } from "@/services/users/getWelcome";
import { dayText } from "@/utils/dayText";
import { getSessionUser } from "@/utils/getUserWithRole";
import { initials } from "@/utils/initials";
import { slotText } from "@/utils/slotText";
import { privatePage } from "@/utils/seo";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";

type Visit = Awaited<ReturnType<typeof getWelcome>>["visits"][number];

function VisitStatus({ status }: { status: Visit["status"] }) {
  const confirmed = status === "CONFIRMED";
  return (
    <span
      className={`w-fit rounded-full px-3 py-1 text-sm font-medium ${
        confirmed
          ? "bg-green-100 text-green-800"
          : "bg-amber-100 text-amber-900"
      }`}
    >
      {confirmed ? "Confirmed" : "Awaiting confirmation"}
    </span>
  );
}

export const metadata = privatePage("Welcome");

/** Where patients arrive after logging in. The navbar comes from the layout. */
export default async function UserHomePage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  if (user.role !== "PATIENT") return <Landing />;

  const { patient, visits, doctors } = await getWelcome(user.id);
  if (!patient) redirect("/login");

  const firstName = patient.name.trim().split(" ")[0];
  const [next, ...later] = visits;

  return (
    <main className="mx-auto max-w-6xl px-4 pt-8 pb-16 text-slate-900 sm:px-6 md:pt-20">
      {/* The top padding leaves room for the doctor to rise above the panel */}
      <section className="rounded-3xl bg-blue-700 text-white md:grid md:grid-cols-[1.6fr_1fr] md:gap-8">
        <div className="min-w-0 px-6 py-10 sm:px-12 md:py-14">
          <h1 className="text-4xl leading-[1.1] font-bold tracking-tight break-words sm:text-5xl">
            Welcome, {firstName}
          </h1>

          {next ? (
            <>
              <p className="mt-4 text-lg text-blue-50">
                Here is your next appointment.
              </p>
              <div className="mt-6 max-w-lg rounded-2xl bg-white p-6 text-slate-900">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-2xl font-bold tracking-tight">
                      {dayText(next.date)}
                    </p>
                    <p className="text-lg text-slate-600 tabular-nums">
                      {slotText(next.slotTime)}
                    </p>
                  </div>
                  <VisitStatus status={next.status} />
                </div>
                <div className="mt-5 border-t border-slate-200 pt-4">
                  <p className="font-medium break-words">
                    Dr. {next.doctor.name}
                  </p>
                  <p className="text-sm break-words text-slate-600">
                    {next.doctor.doctorDetails?.speciality &&
                      `${next.doctor.doctorDetails.speciality}, `}
                    for {next.patientName}
                  </p>
                </div>
              </div>
            </>
          ) : (
            <p className="mt-4 max-w-md text-lg leading-relaxed text-blue-50">
              You have no upcoming appointments. When you need a doctor, pick a
              time that suits you.
            </p>
          )}

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/appointment"
              className="flex h-12 items-center rounded-xl bg-white px-6 font-medium text-blue-800 transition-colors hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              Book an appointment
            </Link>
            <Link
              href="/history"
              className="flex h-12 items-center rounded-xl border border-blue-300 px-6 font-medium transition-colors hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              {next ? "Manage my appointments" : "View my history"}
            </Link>
          </div>
        </div>

        <div className="relative hidden md:block">
          <Image
            src="/hero.png"
            alt=""
            width={383}
            height={651}
            priority
            className="absolute right-6 bottom-0 h-[calc(100%+3rem)] max-h-[34rem] w-auto max-w-none object-contain object-bottom lg:right-12"
          />
        </div>
      </section>

      {!patient.phonenumber && (
        <p className="mt-6 rounded-2xl bg-amber-50 px-6 py-4 text-amber-900">
          The clinic has no phone number for you.{" "}
          <Link
            href="/profile"
            className="font-medium underline underline-offset-4"
          >
            Add your number
          </Link>{" "}
          so they can call if something changes.
        </p>
      )}

      {later.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-4 text-xl font-bold">Also coming up</h2>
          <ul className="divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white">
            {later.map((visit) => (
              <li
                key={visit.id}
                className="grid gap-3 px-6 py-5 sm:grid-cols-[11rem_minmax(0,1fr)_auto] sm:items-center sm:gap-6"
              >
                <div>
                  <p className="font-medium">{dayText(visit.date)}</p>
                  <p className="text-slate-600 tabular-nums">
                    {slotText(visit.slotTime)}
                  </p>
                </div>
                <div className="min-w-0">
                  <p className="font-medium break-words">
                    Dr. {visit.doctor.name}
                  </p>
                  <p className="text-sm break-words text-slate-600">
                    For {visit.patientName}
                  </p>
                </div>
                <VisitStatus status={visit.status} />
              </li>
            ))}
          </ul>
        </section>
      )}

      {doctors.length > 0 && (
        <section className="mt-12">
          <div className="mb-4 flex flex-wrap items-baseline justify-between gap-3">
            <h2 className="text-xl font-bold">Doctors taking bookings</h2>
            <Link
              href="/appointment"
              className="font-medium text-blue-700 underline-offset-4 hover:underline"
            >
              See all times
            </Link>
          </div>
          <ul className="divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white">
            {doctors.map((doctor) => (
              <li key={doctor.id} className="flex items-center gap-4 px-6 py-5">
                <span
                  aria-hidden="true"
                  className="flex size-12 shrink-0 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-800"
                >
                  {initials(doctor.name)}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-medium break-words">Dr. {doctor.name}</p>
                  {doctor.doctorDetails?.speciality && (
                    <p className="text-slate-600">
                      {doctor.doctorDetails.speciality}
                    </p>
                  )}
                </div>
                {doctor.doctorDetails?.fees != null && (
                  <p className="shrink-0 font-medium tabular-nums">
                    ₹{doctor.doctorDetails.fees.toLocaleString("en-IN")}
                  </p>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
