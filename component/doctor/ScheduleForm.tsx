"use client";

import ScheduleFields, { finishDraft } from "@/component/ScheduleFields";
import { Schedule } from "@/utils/worksOn";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

export default function ScheduleForm({
  initial,
  today,
}: {
  initial: Schedule;
  /** The clinic's date, as YYYY-MM-DD */
  today: string;
}) {
  const router = useRouter();
  const [draft, setDraft] = useState({ ...initial, newDate: "" });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const schedule = finishDraft(draft);
    setSaving(true);
    setError("");
    try {
      const res = await fetch("/api/schedule", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(schedule),
      });
      if (!res.ok) {
        const data = await res.json();
        setError(data.error);
        return;
      }
      setDraft({ ...schedule, newDate: "" });
      toast.success("Availability saved");
      router.refresh();
    } catch {
      setError("Could not reach the server. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-8">
      <ScheduleFields draft={draft} onChange={setDraft} today={today} />

      {error && (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={saving}
        className="h-12 cursor-pointer rounded-xl bg-blue-700 px-6 font-medium text-white transition-colors hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 disabled:cursor-not-allowed disabled:bg-slate-500 sm:w-fit"
      >
        {saving ? "Saving..." : "Save availability"}
      </button>
    </form>
  );
}
