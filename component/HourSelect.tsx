"use client";

import Dropdown from "@/component/Dropdown";
import { hourText } from "@/utils/slotText";
import { useState } from "react";

export const OPENING_HOURS = Array.from({ length: 24 }, (_, i) => i);
export const CLOSING_HOURS = Array.from({ length: 24 }, (_, i) => i + 1);

export default function HourSelect({
  label,
  name,
  hours,
  defaultValue,
  invalid,
}: {
  label: string;
  name: string;
  hours: number[];
  defaultValue: number;
  invalid?: boolean;
}) {
  const [hour, setHour] = useState(String(defaultValue));

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={name} className="text-sm font-medium text-slate-800">
        {label}
      </label>
      <Dropdown
        id={name}
        label={label}
        options={hours.map((h) => ({ value: String(h), label: hourText(h) }))}
        value={hour}
        onChange={setHour}
        describedBy={invalid ? "hours-error" : undefined}
        buttonClassName={`h-12 w-full rounded-xl border bg-white px-4 text-slate-900 transition-colors focus-visible:border-blue-700 focus-visible:ring-4 focus-visible:ring-blue-100 focus-visible:outline-none ${
          invalid ? "border-red-600" : "border-slate-300 hover:border-slate-400"
        }`}
      />
      <input type="hidden" name={name} value={hour} />
    </div>
  );
}
