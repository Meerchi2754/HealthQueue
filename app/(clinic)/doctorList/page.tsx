"use client";
import DoctorForm from "@/component/clinic/DoctorForm";
import ListCell from "@/component/clinic/ListCell";
import { ClinicDoctorsBody } from "@/component/skeletons/staff";
import { Doctor } from "@/types";
import { hourText } from "@/utils/slotText";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

const COLUMNS =
  "lg:grid lg:grid-cols-[minmax(0,2.2fr)_minmax(0,1.6fr)_1fr_0.8fr_1fr_auto] lg:items-center lg:gap-6";

function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

function NotSet() {
  return <span className="font-medium text-amber-800">Not set</span>;
}

export default function DoctorList() {
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [search, setSearch] = useState("");
  // undefined: panel closed, null: adding, Doctor: editing
  const [editing, setEditing] = useState<Doctor | null | undefined>();

  const loadDoctors = useCallback(async () => {
    try {
      const response = await fetch("/api/getAllDoctor");
      if (!response.ok) throw new Error("Request failed");
      const data = await response.json();
      setDoctors(data.data);
      setFailed(false);
    } catch (error) {
      console.log(error);
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDoctors();
  }, [loadDoctors]);

  const query = search.trim().toLowerCase();
  const visible = doctors.filter((d) =>
    [d.name, d.email, d.doctorDetails?.speciality ?? ""].some((value) =>
      value.toLowerCase().includes(query),
    ),
  );
  const availableCount = doctors.filter(
    (d) => d.doctorDetails?.isAvailable,
  ).length;

  const addButton = (
    <button
      type="button"
      onClick={() => setEditing(null)}
      className="h-11 shrink-0 cursor-pointer rounded-xl bg-blue-700 px-5 font-medium text-white transition-colors hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
    >
      Add doctor
    </button>
  );

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 text-slate-900 sm:px-6">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Doctors</h1>
          {!loading && !failed && doctors.length > 0 && (
            <p className="mt-1 text-slate-600">
              {availableCount} of {doctors.length} available for booking
            </p>
          )}
        </div>
        {!loading && !failed && doctors.length > 0 && addButton}
      </div>

      {loading && <ClinicDoctorsBody />}

      {!loading && failed && (
        <div className="rounded-2xl border border-slate-200 bg-white px-6 py-14 text-center">
          <p className="text-lg font-medium">Could not load the doctors</p>
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              loadDoctors();
            }}
            className="mt-4 h-11 cursor-pointer rounded-xl border border-slate-300 px-5 font-medium hover:bg-slate-50"
          >
            Try again
          </button>
        </div>
      )}

      {!loading && !failed && doctors.length === 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white px-6 py-14 text-center">
          <p className="text-lg font-medium">No doctors yet</p>
          <p className="mx-auto mt-1 mb-6 max-w-sm text-slate-600">
            Add your first doctor so patients can start booking appointments.
          </p>
          {addButton}
        </div>
      )}

      {!loading && !failed && doctors.length > 0 && (
        <>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search doctors"
            placeholder="Search by name, email or speciality"
            className="mb-4 h-11 w-full max-w-sm rounded-xl border border-slate-300 bg-white px-4 placeholder:text-slate-500 focus:border-blue-700 focus:ring-4 focus:ring-blue-100 focus:outline-none"
          />

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <div
              aria-hidden="true"
              className={`hidden border-b border-slate-200 bg-slate-50 px-6 py-3 text-sm font-medium text-slate-600 ${COLUMNS}`}
            >
              <span>Doctor</span>
              <span>Speciality</span>
              <span>Hours</span>
              <span>Fee</span>
              <span>Status</span>
              <span className="w-16" />
            </div>

            <ul className="divide-y divide-slate-200">
              {visible.map((d) => {
                const details = d.doctorDetails;
                const hasHours =
                  details?.startTime != null && details?.endTime != null;
                return (
                  <li
                    key={d.id}
                    className={`flex flex-col gap-3 px-6 py-5 transition-colors hover:bg-slate-50 lg:py-4 ${COLUMNS}`}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        aria-hidden="true"
                        className="flex size-11 shrink-0 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-800"
                      >
                        {initials(d.name)}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate font-medium">Dr. {d.name}</p>
                        <p className="truncate text-sm text-slate-600">
                          {d.email}
                        </p>
                        {d.phonenumber && (
                          <p className="truncate text-sm text-slate-600">
                            {d.phonenumber}
                          </p>
                        )}
                      </div>
                    </div>

                    <ListCell label="Speciality">
                      <p className="truncate">
                        {details?.speciality || <NotSet />}
                      </p>
                      {details && details.degree.length > 0 && (
                        <p className="truncate text-sm text-slate-600">
                          {details.degree.join(", ")}
                        </p>
                      )}
                    </ListCell>

                    <ListCell label="Hours">
                      <span className="tabular-nums">
                        {hasHours ? (
                          `${hourText(details.startTime!)} to ${hourText(details.endTime!)}`
                        ) : (
                          <NotSet />
                        )}
                      </span>
                    </ListCell>

                    <ListCell label="Fee">
                      <span className="tabular-nums">
                        {details?.fees ? `₹${details.fees}` : <NotSet />}
                      </span>
                    </ListCell>

                    <ListCell label="Status">
                      <span
                        className={`inline-block rounded-full px-3 py-1 text-sm font-medium ${
                          details?.isAvailable
                            ? "bg-green-100 text-green-800"
                            : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {details?.isAvailable ? "Available" : "Unavailable"}
                      </span>
                    </ListCell>

                    <button
                      type="button"
                      onClick={() => setEditing(d)}
                      aria-label={`Edit Dr. ${d.name}`}
                      className="h-10 cursor-pointer rounded-lg border border-slate-300 font-medium text-blue-700 transition-colors hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-blue-700 lg:w-16"
                    >
                      Edit
                    </button>
                  </li>
                );
              })}
            </ul>

            {visible.length === 0 && (
              <p className="px-6 py-12 text-center text-slate-600">
                No doctors match “{search.trim()}”.
              </p>
            )}
          </div>
        </>
      )}

      {editing !== undefined && (
        <DoctorForm
          doctor={editing}
          onClose={() => setEditing(undefined)}
          onSaved={(message) => {
            setEditing(undefined);
            toast.success(message);
            loadDoctors();
          }}
        />
      )}
    </main>
  );
}
