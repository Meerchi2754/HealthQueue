import CancelAppointment from "@/component/CancelAppointment";
import { historyAppointment } from "@/services/history/historyAppointment";
import { CANCEL_HOURS, canCancel } from "@/utils/cancelRule";
import { clinicToday } from "@/utils/clinicTime";
import { formatDate } from "@/utils/formatDate";
import { getUserWithRole } from "@/utils/getUserWithRole";
import { slotText } from "@/utils/slotText";
import { privatePage } from "@/utils/seo";
import Link from "next/link";
import { redirect } from "next/navigation";

type HistoryItem = Awaited<ReturnType<typeof historyAppointment>>[number];

const STATUS = {
  CONFIRMED: { text: "Confirmed", style: "bg-green-100 text-green-800" },
  PENDING: {
    text: "Awaiting confirmation",
    style: "bg-amber-100 text-amber-900",
  },
  REJECTED: { text: "Cancelled", style: "bg-red-100 text-red-800" },
};

function paymentText(item: HistoryItem) {
  const online = item.paymentMethod === "online";
  if (item.paymentStatus === "PAID") {
    if (item.refundedAt) return "Refunded in full";
    return item.status === "REJECTED"
      ? "Paid. The clinic will refund you in full."
      : `Paid ${online ? "online" : "in cash"}`;
  }
  if (item.status === "REJECTED") return "Not paid";
  return online ? "Online payment not finished" : "Pay at the clinic";
}

const byTime = (a: HistoryItem, b: HistoryItem) =>
  a.date.localeCompare(b.date) ||
  parseInt(a.slotTime, 10) - parseInt(b.slotTime, 10);

function AppointmentGroup({
  title,
  items,
  empty,
  cancellable = false,
}: {
  title: string;
  items: HistoryItem[];
  empty: string;
  cancellable?: boolean;
}) {
  return (
    <section className="mb-10">
      <h2 className="mb-4 text-xl font-bold">{title}</h2>
      {items.length === 0 ? (
        <p className="rounded-2xl border border-slate-200 px-6 py-8 text-slate-600">
          {empty}
        </p>
      ) : (
        <ul className="divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white">
          {items.map((item) => {
            const status = STATUS[item.status];
            return (
              <li
                key={item.id}
                className="grid gap-3 px-6 py-5 sm:grid-cols-[11rem_minmax(0,1fr)_auto] sm:items-center sm:gap-6"
              >
                <div>
                  <p className="font-medium">{formatDate(item.date)}</p>
                  <p className="text-slate-600 tabular-nums">
                    {slotText(item.slotTime)}
                  </p>
                </div>
                <div className="min-w-0">
                  <p className="truncate font-medium">Dr. {item.doctor.name}</p>
                  <p className="text-sm text-slate-600">
                    For {item.patientName}
                  </p>
                  <p className="text-sm text-slate-600">{paymentText(item)}</p>
                </div>
                <div className="flex items-center gap-4 sm:flex-col sm:items-end sm:gap-2">
                  <span
                    className={`w-fit rounded-full px-3 py-1 text-sm font-medium ${status.style}`}
                  >
                    {status.text}
                  </span>
                  {cancellable && canCancel(item.date, item.slotTime) && (
                    <CancelAppointment
                      id={item.id}
                      summary={`Dr. ${item.doctor.name}, ${formatDate(item.date)}, ${slotText(item.slotTime)}`}
                      paid={item.paymentStatus === "PAID"}
                    />
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

export const metadata = privatePage("Your appointments");

export default async function History() {
  const user = await getUserWithRole("PATIENT");
  if (!user) redirect("/login");

  const appointments = await historyAppointment(user.id);
  const today = clinicToday();
  const isUpcoming = (a: HistoryItem) =>
    a.date >= today && a.status !== "REJECTED";
  const upcoming = appointments.filter(isUpcoming).sort(byTime);
  const past = appointments
    .filter((a) => !isUpcoming(a))
    .sort((a, b) => byTime(b, a));

  return (
    <main className="mx-auto max-w-4xl px-4 py-10 text-slate-900 sm:px-6">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-3xl font-bold tracking-tight">Your appointments</h1>
        <Link
          href="/appointment"
          className="flex h-11 items-center rounded-xl bg-blue-700 px-5 font-medium text-white transition-colors hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
        >
          Book an appointment
        </Link>
      </div>

      <AppointmentGroup
        title="Upcoming"
        items={upcoming}
        empty="You have no upcoming appointments."
        cancellable
      />
      {upcoming.length > 0 && (
        <p className="-mt-6 mb-10 text-sm text-slate-600">
          You can cancel up to {CANCEL_HOURS} hours before your visit and get a
          full refund. After that, please contact the clinic.
        </p>
      )}
      {past.length > 0 && (
        <AppointmentGroup title="Past and cancelled" items={past} empty="" />
      )}
    </main>
  );
}
