"use client";

import AuthField from "@/component/authField";
import HourSelect, {
  CLOSING_HOURS,
  OPENING_HOURS,
} from "@/component/HourSelect";
import ScheduleFields, { finishDraft } from "@/component/ScheduleFields";
import { Doctor } from "@/types";
import { clinicToday } from "@/utils/clinicTime";
import { DoctorFormErrors } from "@/validation/doctorFormSchema";
import { useEffect, useRef, useState } from "react";

type DoctorFormProps = {
  /** The doctor to edit, or null to add a new one */
  doctor: Doctor | null;
  /** Set when a superadmin adds a doctor to this clinic */
  clinicId?: number;
  onClose: () => void;
  onSaved: (message: string) => void;
};

export default function DoctorForm({
  doctor,
  clinicId,
  onClose,
  onSaved,
}: DoctorFormProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<DoctorFormErrors>({});
  const [formError, setFormError] = useState("");
  const details = doctor?.doctorDetails;
  const [today] = useState(clinicToday);
  const [savedSchedule] = useState({
    workingDays: details?.workingDays ?? [0, 1, 2, 3, 4, 5, 6],
    daysOff: details?.daysOff.filter((date) => date >= today) ?? [],
  });
  const [draft, setDraft] = useState({ ...savedSchedule, newDate: "" });

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const text = (key: string) => String(formData.get(key) ?? "");
    const values = {
      name: text("name"),
      email: text("email"),
      phonenumber: text("phonenumber"),
      speciality: text("speciality"),
      degree: text("degree")
        .split(",")
        .map((d) => d.trim())
        .filter(Boolean),
      fees: Number(text("fees")),
      startTime: Number(text("startTime")),
      endTime: Number(text("endTime")),
      isAvailable: formData.get("isAvailable") === "on",
    };

    const schedule = finishDraft(draft);
    const scheduleChanged =
      schedule.daysOff.join() !== savedSchedule.daysOff.join() ||
      [...schedule.workingDays].sort().join() !==
        [...savedSchedule.workingDays].sort().join();

    const createUrl = clinicId
      ? "/api/superadmin/doctors"
      : "/api/createDoctor";

    setSaving(true);
    setErrors({});
    setFormError("");
    try {
      const res = await fetch(doctor ? "/api/update" : createUrl, {
        method: doctor ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          doctor
            ? {
                ...values,
                ...(scheduleChanged ? schedule : {}),
                doctorId: doctor.id,
              }
            : {
                ...values,
                ...schedule,
                password: text("password"),
                clinicId,
              },
        ),
      });
      const data = await res.json();

      if (!res.ok) {
        if (data.message && typeof data.message === "object") {
          setErrors(data.message);
          setFormError("Please check the highlighted fields.");
        } else {
          setFormError(data.error ?? "Could not save the doctor.");
        }
        return;
      }
      onSaved(doctor ? "Changes saved" : `Dr. ${values.name} added`);
    } catch {
      setFormError("Could not reach the server. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      aria-labelledby="doctor-form-title"
      className="ml-auto h-dvh max-h-none w-full max-w-lg bg-white text-slate-900 shadow-2xl backdrop:bg-slate-900/40"
    >
      <form onSubmit={handleSubmit} className="flex h-full flex-col">
        <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-6 py-5">
          <h2 id="doctor-form-title" className="text-xl font-bold">
            {doctor ? `Edit Dr. ${doctor.name}` : "Add a doctor"}
          </h2>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            className="cursor-pointer rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-blue-700"
          >
            Close
          </button>
        </div>

        <div className="flex flex-1 flex-col gap-5 overflow-y-auto px-6 py-6">
          <AuthField
            label="Name"
            name="name"
            defaultValue={doctor?.name}
            hint="Leave out “Dr.”, it is added for you."
            errors={errors.name}
          />
          <AuthField
            label="Email"
            name="email"
            type="email"
            autoComplete="off"
            defaultValue={doctor?.email}
            errors={errors.email}
          />
          {!doctor && (
            <AuthField
              label="Password"
              name="password"
              type="password"
              autoComplete="new-password"
              hint="For the doctor's own login. 8 to 12 characters, with an uppercase letter, a lowercase letter, a number and a special character."
              errors={errors.password}
            />
          )}
          <AuthField
            label="Phone (optional)"
            name="phonenumber"
            type="tel"
            autoComplete="off"
            required={false}
            defaultValue={doctor?.phonenumber ?? ""}
            errors={errors.phonenumber}
          />
          <AuthField
            label="Speciality"
            name="speciality"
            placeholder="Cardiologist"
            defaultValue={details?.speciality ?? ""}
            errors={errors.speciality}
          />
          <AuthField
            label="Degrees (optional)"
            name="degree"
            placeholder="MBBS, MD"
            required={false}
            hint="Separate degrees with commas."
            defaultValue={details?.degree?.join(", ") ?? ""}
            errors={errors.degree}
          />
          <AuthField
            label="Consultation fee (₹)"
            name="fees"
            type="number"
            min={1}
            max={100000}
            step={1}
            defaultValue={details?.fees ?? ""}
            errors={errors.fees}
          />

          <div>
            <div className="grid grid-cols-2 gap-4">
              <HourSelect
                label="Opens at"
                name="startTime"
                hours={OPENING_HOURS}
                defaultValue={details?.startTime ?? 9}
              />
              <HourSelect
                label="Closes at"
                name="endTime"
                hours={CLOSING_HOURS}
                defaultValue={details?.endTime ?? 17}
                invalid={Boolean(errors.endTime)}
              />
            </div>
            {errors.endTime && (
              <p id="hours-error" className="mt-1.5 text-sm text-red-700">
                {errors.endTime[0]}
              </p>
            )}
          </div>

          <div>
            <ScheduleFields draft={draft} onChange={setDraft} today={today} />
            {errors.daysOff && (
              <p className="mt-1.5 text-sm text-red-700">{errors.daysOff[0]}</p>
            )}
            <p className="mt-3 text-sm text-slate-600">
              Appointments already booked stay, even on days that are off.
            </p>
          </div>

          <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-slate-300 px-4 py-3">
            <span>
              <span className="block text-sm font-medium text-slate-800">
                Available for booking
              </span>
              <span className="block text-sm text-slate-600">
                Patients only see available doctors.
              </span>
            </span>
            <input
              type="checkbox"
              role="switch"
              name="isAvailable"
              defaultChecked={doctor ? Boolean(details?.isAvailable) : true}
              className="relative h-6 w-11 shrink-0 cursor-pointer appearance-none rounded-full bg-slate-400 transition-colors before:absolute before:top-0.5 before:left-0.5 before:size-5 before:rounded-full before:bg-white before:transition-transform checked:bg-blue-700 checked:before:translate-x-5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
            />
          </label>
        </div>

        <div className="border-t border-slate-200 px-6 py-4">
          {formError && (
            <p role="alert" className="mb-3 text-sm text-red-700">
              {formError}
            </p>
          )}
          <button
            type="submit"
            disabled={saving}
            className="h-12 w-full cursor-pointer rounded-xl bg-blue-700 font-medium text-white transition-colors hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 disabled:cursor-not-allowed disabled:bg-slate-500"
          >
            {saving ? "Saving..." : doctor ? "Save changes" : "Add doctor"}
          </button>
        </div>
      </form>
    </dialog>
  );
}
