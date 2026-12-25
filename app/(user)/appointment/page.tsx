"use client";
import DateTimePicker from "@/component/DateTimePicker";
import { SlotPickerSkeleton } from "@/component/skeletons/patient";
import { addDays, clinicToday, slotStart } from "@/utils/clinicTime";
import { dayText } from "@/utils/dayText";
import { initials } from "@/utils/initials";
import { hourText, slotValue } from "@/utils/slotText";
import { Schedule, worksOn } from "@/utils/worksOn";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

type DoctorSlots = Schedule & {
  doctorId: number;
  speciality: string | null;
  fees: number | null;
  startTime: number | null;
  endTime: number | null;
  user: { name: string };
};

type BookedSlot = {
  doctorId: number;
  slotTime: string;
  date: string;
};

const DAYS_AHEAD = 14;

export default function AppointmentPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [doctors, setDoctors] = useState<DoctorSlots[]>([]);
  const [booked, setBooked] = useState<BookedSlot[]>([]);
  // The first day that can be booked
  const [today, setToday] = useState("");
  const [doctorId, setDoctorId] = useState<number | null>(null);
  // Empty until the patient picks a day: the first free one is shown
  const [pickedDate, setPickedDate] = useState("");
  const [hour, setHour] = useState<number | null>(null);
  const [search, setSearch] = useState("");
  const [opening, setOpening] = useState(false);

  const loadSlots = useCallback(async () => {
    try {
      const [slotRes, bookedRes] = await Promise.all([
        fetch("/api/slot"),
        fetch("/api/bookedSlots"),
      ]);
      if (!slotRes.ok || !bookedRes.ok) {
        throw new Error("One or more requests failed");
      }
      const [slotData, bookedData] = await Promise.all([
        slotRes.json(),
        bookedRes.json(),
      ]);
      setToday(clinicToday());
      setDoctors(slotData.data);
      setBooked(bookedData.data);
      setFailed(false);
    } catch (error) {
      console.log(error);
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSlots();
  }, [loadSlots]);

  const freeHours = (doctor: DoctorSlots, date: string) => {
    const hours: number[] = [];
    if (doctor.startTime == null || doctor.endTime == null) return hours;
    if (!worksOn(doctor, date)) return hours;

    for (let h = doctor.startTime; h < doctor.endTime; h++) {
      // Skip times that have already started
      if (slotStart(date, h) <= Date.now()) continue;
      const isBooked = booked.some(
        (b) =>
          b.doctorId === doctor.doctorId &&
          b.slotTime === slotValue(h) &&
          b.date === date,
      );
      if (!isBooked) hours.push(h);
    }
    return hours;
  };

  const doctor = doctors.find((d) => d.doctorId === doctorId) ?? doctors[0];
  const freeDays =
    doctor && today
      ? Array.from({ length: DAYS_AHEAD + 1 }, (_, i) =>
          addDays(today, i),
        ).filter((day) => freeHours(doctor, day).length > 0)
      : [];
  const date = freeDays.includes(pickedDate)
    ? pickedDate
    : (freeDays[0] ?? today);

  const openBooking = async (chosen: number, slot: string) => {
    setOpening(true);
    try {
      const res = await fetch("/api/me");
      const { loggedIn, role } = await res.json();
      if (loggedIn && role !== "PATIENT") {
        toast.error("Log in with a patient account to book.");
      }
      // The booking page asks for login if needed, then comes back
      router.push(
        `/appointment/booking?doctorId=${chosen}&slot=${encodeURIComponent(
          slot,
        )}&date=${encodeURIComponent(date)}`,
      );
    } catch {
      toast.error("Could not reach the server. Please try again.");
    } finally {
      setOpening(false);
    }
  };

  const query = search.trim().toLowerCase();
  const visible = doctors.filter((d) =>
    [d.user.name, d.speciality ?? ""].some((value) =>
      value.toLowerCase().includes(query),
    ),
  );

  return (
    <main className="mx-auto max-w-5xl px-4 py-10 text-slate-900 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight">
        Book an appointment
      </h1>
      <p className="mt-1 mb-8 text-slate-600">
        Choose a doctor, then pick a day and time that suit you.
      </p>

      {loading && <SlotPickerSkeleton />}

      {!loading && failed && (
        <div className="rounded-2xl border border-slate-200 bg-white px-6 py-14 text-center">
          <p className="text-lg font-medium">Could not load the doctors</p>
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              loadSlots();
            }}
            className="mt-4 h-11 cursor-pointer rounded-xl border border-slate-300 px-5 font-medium hover:bg-slate-50"
          >
            Try again
          </button>
        </div>
      )}

      {!loading && !failed && doctors.length === 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white px-6 py-14 text-center">
          <p className="text-lg font-medium">
            No doctors are available right now
          </p>
          <p className="mt-1 text-slate-600">Please check again later.</p>
        </div>
      )}

      {!loading && !failed && doctor && (
        <>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search doctors"
            placeholder="Search by doctor or speciality"
            className="mb-4 h-11 w-full rounded-xl border border-slate-300 bg-white px-4 placeholder:text-slate-500 focus:border-blue-700 focus:ring-4 focus:ring-blue-100 focus:outline-none sm:max-w-sm"
          />

          {/* A long list scrolls, so the calendar stays close */}
          <div
            role="group"
            aria-label="Choose a doctor"
            className="-mx-1 mb-6 grid max-h-72 gap-3 overflow-y-auto p-1 sm:grid-cols-2 lg:grid-cols-3"
          >
            {visible.map((d) => {
              const selected = d.doctorId === doctor.doctorId;
              return (
                <button
                  key={d.doctorId}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => {
                    if (selected) return;
                    setDoctorId(d.doctorId);
                    setHour(null);
                  }}
                  className={`flex cursor-pointer items-center gap-3 rounded-2xl border p-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-blue-700 ${
                    selected
                      ? "border-blue-700 bg-blue-50"
                      : "border-slate-200 bg-white hover:border-blue-300"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="flex size-12 shrink-0 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-800"
                  >
                    {initials(d.user.name)}
                  </span>
                  <span className="min-w-0">
                    <span className="block font-medium break-words">
                      Dr. {d.user.name}
                    </span>
                    {d.speciality && (
                      <span className="block text-sm break-words text-slate-600">
                        {d.speciality}
                      </span>
                    )}
                    {d.fees != null && (
                      <span className="block text-sm text-slate-600">
                        Fee ₹{d.fees.toLocaleString("en-IN")}
                      </span>
                    )}
                  </span>
                </button>
              );
            })}
          </div>
          {visible.length === 0 && (
            <p className="mb-6 text-slate-600">
              No doctors match “{search.trim()}”.
            </p>
          )}

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl shadow-blue-900/5">
            {/* A new key opens the calendar on the new doctor's first free day */}
            <DateTimePicker
              key={doctor.doctorId}
              firstDay={today}
              lastDay={addDays(today, DAYS_AHEAD)}
              freeHours={(day) => freeHours(doctor, day)}
              date={date}
              hour={hour}
              onDate={(day) => {
                setPickedDate(day);
                setHour(null);
              }}
              onHour={setHour}
              note="Times are in India time"
              emptyText={`Dr. ${doctor.user.name} has no free times in the next two weeks. Please choose another doctor.`}
            />
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 px-6 py-5 sm:px-8">
              <div className="min-w-0" aria-live="polite">
                <p className="font-medium break-words">
                  Dr. {doctor.user.name}
                </p>
                <p className="text-slate-600">
                  {hour === null
                    ? "Choose a time to continue"
                    : `${dayText(date)}, ${hourText(hour)} to ${hourText(hour + 1)}`}
                </p>
              </div>
              <button
                type="button"
                disabled={hour === null || opening}
                onClick={() => {
                  if (hour !== null) {
                    openBooking(doctor.doctorId, slotValue(hour));
                  }
                }}
                className="h-12 w-full cursor-pointer rounded-xl bg-blue-700 px-8 font-medium text-white transition-colors hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-600 sm:w-auto"
              >
                Continue
              </button>
            </div>
          </div>
        </>
      )}
    </main>
  );
}
