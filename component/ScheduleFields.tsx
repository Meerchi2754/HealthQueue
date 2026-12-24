"use client";

import { formatDate } from "@/utils/formatDate";
import { Schedule } from "@/utils/worksOn";
import { useState } from "react";

/** A schedule being edited, with the date that is chosen but not added yet. */
export type ScheduleDraft = Schedule & { newDate: string };

/** The schedule to save. Includes a chosen date even if Add was not clicked. */
export function finishDraft({
  workingDays,
  daysOff,
  newDate,
}: ScheduleDraft): Schedule {
  return {
    workingDays,
    daysOff:
      newDate && !daysOff.includes(newDate)
        ? [...daysOff, newDate].sort()
        : daysOff,
  };
}

const WEEK = [
  { day: 1, label: "Monday" },
  { day: 2, label: "Tuesday" },
  { day: 3, label: "Wednesday" },
  { day: 4, label: "Thursday" },
  { day: 5, label: "Friday" },
  { day: 6, label: "Saturday" },
  { day: 0, label: "Sunday" },
];

export default function ScheduleFields({
  draft,
  onChange,
  today,
}: {
  draft: ScheduleDraft;
  onChange: (draft: ScheduleDraft) => void;
  /** The clinic's date, as YYYY-MM-DD */
  today: string;
}) {
  const { workingDays, daysOff, newDate } = draft;
  const [dateError, setDateError] = useState("");

  const addDate = () => {
    if (newDate < today) {
      setDateError("Choose today or a later date.");
      return;
    }
    setDateError("");
    onChange({ ...finishDraft(draft), newDate: "" });
  };

  return (
    <div className="flex flex-col gap-8">
      <fieldset>
        <legend className="font-medium">Working days</legend>
        <p className="mt-0.5 mb-3 text-sm text-slate-600">
          These repeat every week.
        </p>
        <div className="divide-y divide-slate-200 border-y border-slate-200">
          {WEEK.map(({ day, label }) => {
            const works = workingDays.includes(day);
            return (
              <label
                key={day}
                className="flex cursor-pointer items-center justify-between gap-4 py-3"
              >
                <span className="font-medium">{label}</span>
                <span className="flex items-center gap-3">
                  <span
                    aria-hidden="true"
                    className={`text-sm ${works ? "text-blue-700" : "text-slate-600"}`}
                  >
                    {works ? "Available" : "Not available"}
                  </span>
                  <input
                    type="checkbox"
                    role="switch"
                    aria-label={`Available on ${label}`}
                    checked={works}
                    onChange={(e) =>
                      onChange({
                        ...draft,
                        workingDays: e.target.checked
                          ? [...workingDays, day]
                          : workingDays.filter((d) => d !== day),
                      })
                    }
                    className="relative h-6 w-11 shrink-0 cursor-pointer appearance-none rounded-full bg-slate-400 transition-colors before:absolute before:top-0.5 before:left-0.5 before:size-5 before:rounded-full before:bg-white before:transition-transform checked:bg-blue-700 checked:before:translate-x-5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
                  />
                </span>
              </label>
            );
          })}
        </div>
        {workingDays.length === 0 && (
          <p className="mt-3 text-sm text-amber-900">
            With every day off, patients cannot book.
          </p>
        )}
      </fieldset>

      <div>
        <label htmlFor="new-day-off" className="font-medium">
          Days off
        </label>
        <p className="mt-0.5 mb-3 text-sm text-slate-600">
          Single dates with no bookings, such as a holiday.
        </p>
        <div className="flex gap-3">
          <input
            id="new-day-off"
            type="date"
            min={today}
            value={newDate}
            onChange={(e) => onChange({ ...draft, newDate: e.target.value })}
            className="h-12 min-w-0 flex-1 rounded-xl border border-slate-300 bg-white px-4 text-base focus:border-blue-700 focus:ring-4 focus:ring-blue-100 focus:outline-none sm:max-w-60"
          />
          <button
            type="button"
            disabled={!newDate}
            onClick={addDate}
            className="h-12 cursor-pointer rounded-xl border border-slate-300 px-5 font-medium text-blue-700 transition-colors hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 disabled:cursor-not-allowed disabled:text-slate-500 disabled:hover:bg-white"
          >
            Add
          </button>
        </div>
        {dateError && (
          <p role="alert" className="mt-1.5 text-sm text-red-700">
            {dateError}
          </p>
        )}
        {daysOff.length > 0 && (
          <ul className="mt-4 divide-y divide-slate-200 border-y border-slate-200">
            {daysOff.map((date) => (
              <li
                key={date}
                className="flex items-center justify-between gap-4 py-3"
              >
                <span>{formatDate(date)}</span>
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      ...draft,
                      daysOff: daysOff.filter((d) => d !== date),
                    })
                  }
                  aria-label={`Remove ${formatDate(date)}`}
                  className="cursor-pointer rounded-md text-sm font-medium text-red-700 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700"
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
