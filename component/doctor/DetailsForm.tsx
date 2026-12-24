"use client";

import AuthField from "@/component/authField";
import HourSelect, {
  CLOSING_HOURS,
  OPENING_HOURS,
} from "@/component/HourSelect";
import { DoctorFormErrors } from "@/validation/doctorFormSchema";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

type DetailsFormProps = {
  name: string;
  phonenumber: string | null;
  details: {
    speciality: string | null;
    degree: string[];
    fees: number | null;
    startTime: number | null;
    endTime: number | null;
  } | null;
};

export default function DetailsForm({
  name,
  phonenumber,
  details,
}: DetailsFormProps) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<DoctorFormErrors>({});
  const [formError, setFormError] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const text = (key: string) => String(formData.get(key) ?? "");

    setSaving(true);
    setErrors({});
    setFormError("");
    try {
      const res = await fetch("/api/doctorProfile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: text("name"),
          phonenumber: text("phonenumber"),
          speciality: text("speciality"),
          degree: text("degree")
            .split(",")
            .map((d) => d.trim())
            .filter(Boolean),
          fees: Number(text("fees")),
          startTime: Number(text("startTime")),
          endTime: Number(text("endTime")),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data.message) {
          setErrors(data.message);
          setFormError("Please check the highlighted fields.");
        } else {
          setFormError(data.error);
        }
        return;
      }
      toast.success("Details saved");
      router.refresh();
    } catch {
      setFormError("Could not reach the server. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <AuthField
        label="Name"
        name="name"
        autoComplete="name"
        defaultValue={name}
        hint="Leave out “Dr.”, it is added for you."
        errors={errors.name}
      />
      <AuthField
        label="Phone (optional)"
        name="phonenumber"
        type="tel"
        autoComplete="tel"
        required={false}
        defaultValue={phonenumber ?? ""}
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
        defaultValue={details?.degree.join(", ") ?? ""}
        errors={errors.degree}
      />
      <AuthField
        label="Consultation fee (₹)"
        name="fees"
        type="number"
        min={1}
        max={100000}
        step={1}
        hint="A new fee applies to new bookings only."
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
        {errors.endTime ? (
          <p id="hours-error" className="mt-1.5 text-sm text-red-700">
            {errors.endTime[0]}
          </p>
        ) : (
          <p className="mt-1.5 text-sm text-slate-600">
            Appointments already booked stay, even outside new hours.
          </p>
        )}
      </div>
      {formError && (
        <p role="alert" className="text-sm text-red-700">
          {formError}
        </p>
      )}
      <button
        type="submit"
        disabled={saving}
        className="h-12 cursor-pointer rounded-xl bg-blue-700 px-6 font-medium text-white transition-colors hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 disabled:cursor-not-allowed disabled:bg-slate-500 sm:w-fit"
      >
        {saving ? "Saving..." : "Save details"}
      </button>
    </form>
  );
}
