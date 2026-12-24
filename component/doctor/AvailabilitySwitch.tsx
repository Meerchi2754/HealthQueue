"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

export default function AvailabilitySwitch({ initial }: { initial: boolean }) {
  const router = useRouter();
  const [available, setAvailable] = useState(initial);
  const [saving, setSaving] = useState(false);

  const change = async (isAvailable: boolean) => {
    setSaving(true);
    try {
      const res = await fetch("/api/isAvaliable", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isAvailable }),
      });
      if (!res.ok) throw new Error("Request failed");
      setAvailable(isAvailable);
      toast.success(
        isAvailable
          ? "Patients can book you again"
          : "New bookings are switched off",
      );
      router.refresh();
    } catch {
      toast.error("Could not change your availability. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <label className="flex cursor-pointer items-center justify-between gap-6 rounded-2xl border border-slate-200 bg-white px-6 py-4">
      <span>
        <span className="block font-medium">
          {available ? "Taking new bookings" : "Not taking new bookings"}
        </span>
        <span className="block text-sm text-slate-600">
          Appointments already booked are not affected.
        </span>
      </span>
      <input
        type="checkbox"
        role="switch"
        aria-label="Take new bookings"
        checked={available}
        disabled={saving}
        onChange={(e) => change(e.target.checked)}
        className="relative h-6 w-11 shrink-0 cursor-pointer appearance-none rounded-full bg-slate-400 transition-colors before:absolute before:top-0.5 before:left-0.5 before:size-5 before:rounded-full before:bg-white before:transition-transform checked:bg-blue-700 checked:before:translate-x-5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 disabled:cursor-wait disabled:opacity-60"
      />
    </label>
  );
}
