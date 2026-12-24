"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { toast } from "sonner";

type CancelAppointmentProps = {
  id: number;
  /** Such as "Dr. Rao, Thu, 24 Dec 2026, 9 AM to 10 AM" */
  summary: string;
  paid: boolean;
};

export default function CancelAppointment({
  id,
  summary,
  paid,
}: CancelAppointmentProps) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const titleId = `cancel-${id}`;

  const cancel = async () => {
    setSaving(true);
    setError("");
    try {
      const res = await fetch("/api/cancelAppointment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error);
        return;
      }
      dialogRef.current?.close();
      toast.success(
        data.refundDue
          ? "Appointment cancelled. The clinic will refund you in full."
          : "Appointment cancelled",
      );
      router.refresh();
    } catch {
      setError("Could not reach the server. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setError("");
          dialogRef.current?.showModal();
        }}
        aria-label={`Cancel ${summary}`}
        className="cursor-pointer rounded-md text-sm font-medium text-red-700 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700"
      >
        Cancel
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl bg-white p-6 text-slate-900 shadow-2xl backdrop:bg-slate-900/40"
      >
        <h2 id={titleId} className="text-xl font-bold">
          Cancel this appointment?
        </h2>
        <p className="mt-2">{summary}</p>
        <p className="mt-2 text-slate-600">
          {paid
            ? "The clinic will refund you in full. Your time will be offered to other patients."
            : "Your time will be offered to other patients."}
        </p>
        {error && (
          <p role="alert" className="mt-3 text-sm text-red-700">
            {error}
          </p>
        )}
        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            className="h-11 cursor-pointer rounded-xl border border-slate-300 px-5 font-medium hover:bg-slate-50"
          >
            Keep it
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={cancel}
            className="h-11 cursor-pointer rounded-xl bg-red-700 px-5 font-medium text-white hover:bg-red-800 disabled:cursor-wait disabled:bg-slate-500"
          >
            {saving ? "Cancelling..." : "Cancel appointment"}
          </button>
        </div>
      </dialog>
    </>
  );
}
