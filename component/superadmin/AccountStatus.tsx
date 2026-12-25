"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";

const EFFECT = {
  clinic:
    "The clinic can no longer log in, and patients can no longer book its doctors.",
  doctor: "The doctor can no longer log in or be booked.",
  patient: "The patient can no longer log in or book.",
};

/** Shows whether an account is active, with a button to change it. */
export default function AccountStatus({
  account,
  kind,
}: {
  account: { id: number; name: string; isActive: boolean };
  kind: keyof typeof EFFECT;
}) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [refreshing, startRefresh] = useTransition();
  const { id, name, isActive } = account;

  const change = async () => {
    if (
      isActive &&
      !window.confirm(
        `Deactivate ${name}? ${EFFECT[kind]} Existing appointments stay as they are. You can reactivate the account later.`,
      )
    ) {
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/superadmin/accountStatus", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, isActive: !isActive }),
      });
      if (!res.ok) {
        const data = await res.json();
        toast.error(data.error ?? "Could not change the account.");
        return;
      }
      toast.success(`${name} ${isActive ? "deactivated" : "reactivated"}`);
      startRefresh(() => router.refresh());
    } catch {
      toast.error("Could not reach the server. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex items-center gap-3 text-sm">
      <span
        className={`rounded-full px-2.5 py-1 font-medium ${
          isActive ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
        }`}
      >
        {isActive ? "Active" : "Deactivated"}
      </span>
      <button
        type="button"
        disabled={saving || refreshing}
        onClick={change}
        aria-label={`${isActive ? "Deactivate" : "Reactivate"} ${name}`}
        className={`cursor-pointer rounded font-medium underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-blue-700 disabled:cursor-wait disabled:opacity-60 ${
          isActive ? "text-red-700" : "text-blue-700"
        }`}
      >
        {saving || refreshing
          ? "Saving..."
          : isActive
            ? "Deactivate"
            : "Reactivate"}
      </button>
    </div>
  );
}
