"use client";

import { addDays } from "@/utils/clinicTime";
import { hourText } from "@/utils/slotText";
import { useState } from "react";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const CELLS = 42;

// Dates are YYYY-MM-DD and read in UTC, so the device's time zone has no effect
function text(date: string, options: Intl.DateTimeFormatOptions) {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", {
    ...options,
    timeZone: "UTC",
  });
}

const fullDate = (date: string) =>
  text(date, {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });

/** Six weeks from the Monday on or before the 1st of the month (YYYY-MM). */
function monthCells(month: string) {
  const first = `${month}-01`;
  const weekday = new Date(`${first}T00:00:00Z`).getUTCDay();
  const start = addDays(first, -((weekday + 6) % 7));
  return Array.from({ length: CELLS }, (_, i) => addDays(start, i));
}

function Arrow({
  label,
  path,
  disabled,
  onClick,
}: {
  label: string;
  path: string;
  disabled: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="flex size-10 cursor-pointer items-center justify-center rounded-full text-slate-700 transition-colors hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-blue-700 disabled:cursor-default disabled:bg-transparent disabled:text-slate-300"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="size-5 fill-none stroke-current stroke-[2.5]"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d={path} />
      </svg>
    </button>
  );
}

/** A month calendar with the chosen day's free times beside it. */
export default function DateTimePicker({
  firstDay,
  lastDay,
  freeHours,
  date,
  hour,
  onDate,
  onHour,
  note,
  emptyText,
}: {
  /** The days that can be booked, as YYYY-MM-DD */
  firstDay: string;
  lastDay: string;
  /** The hours that are free on a date */
  freeHours: (date: string) => number[];
  date: string;
  hour: number | null;
  onDate: (date: string) => void;
  onHour: (hour: number) => void;
  /** A line under the chosen date */
  note: string;
  /** Shown when the chosen day has no free times */
  emptyText: string;
}) {
  const [month, setMonth] = useState(date.slice(0, 7));
  const hours = freeHours(date);
  const periods = [
    { label: "AM", hours: hours.filter((h) => h < 12) },
    { label: "PM", hours: hours.filter((h) => h >= 12) },
  ].filter((period) => period.hours.length > 0);

  return (
    <div className="grid md:grid-cols-2 md:divide-x md:divide-slate-200">
      <section aria-label="Choose a day" className="px-3 py-6 sm:p-8">
        <div className="flex items-center justify-between gap-2 pl-3">
          <h2 aria-live="polite" className="text-xl font-bold">
            {text(`${month}-01`, { month: "long", year: "numeric" })}
          </h2>
          {/* Bookable days never cover more than two months */}
          <div className="flex gap-1">
            <Arrow
              label="Previous month"
              path="M15 5l-7 7 7 7"
              disabled={month <= firstDay.slice(0, 7)}
              onClick={() => setMonth(firstDay.slice(0, 7))}
            />
            <Arrow
              label="Next month"
              path="M9 5l7 7-7 7"
              disabled={month >= lastDay.slice(0, 7)}
              onClick={() => setMonth(lastDay.slice(0, 7))}
            />
          </div>
        </div>

        <div
          aria-hidden="true"
          className="mt-4 grid grid-cols-7 text-center text-sm font-bold"
        >
          {WEEKDAYS.map((weekday) => (
            <span key={weekday} className="py-2">
              {weekday}
            </span>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-y-1">
          {monthCells(month).map((day) => {
            const number = Number(day.slice(8));
            if (!day.startsWith(month)) {
              return (
                <span
                  key={day}
                  aria-hidden="true"
                  className="mx-auto flex size-11 items-center justify-center text-slate-300 tabular-nums"
                >
                  {number}
                </span>
              );
            }
            const inRange = day >= firstDay && day <= lastDay;
            const free = inRange && freeHours(day).length > 0;
            const selected = free && day === date;
            return (
              <button
                key={day}
                type="button"
                disabled={!free}
                aria-pressed={selected}
                aria-current={day === firstDay ? "date" : undefined}
                aria-label={
                  inRange && !free
                    ? `${fullDate(day)}, no free times`
                    : fullDate(day)
                }
                onClick={() => onDate(day)}
                className={`mx-auto flex size-11 items-center justify-center rounded-full tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
                  selected
                    ? "cursor-pointer bg-blue-700 font-bold text-white"
                    : free
                      ? "cursor-pointer font-medium text-slate-900 hover:bg-blue-50 hover:text-blue-800"
                      : `text-slate-400 ${inRange ? "line-through" : ""}`
                }`}
              >
                {number}
              </button>
            );
          })}
        </div>
      </section>

      <section
        aria-label="Choose a time"
        className="border-t border-slate-200 px-6 py-6 sm:p-8 md:border-t-0"
      >
        <h2 aria-live="polite" className="text-xl font-bold">
          {fullDate(date)}
        </h2>
        <p className="mt-1 text-slate-600">{note}</p>

        {periods.length === 0 && (
          <p className="mt-8 text-slate-600">{emptyText}</p>
        )}
        {periods.map((period) => (
          <div
            key={period.label}
            role="group"
            aria-label={period.label === "AM" ? "Morning" : "Afternoon"}
            className="mt-7"
          >
            <h3 aria-hidden="true" className="mb-3 font-bold">
              {period.label}
            </h3>
            <div className="grid grid-cols-3 gap-2.5">
              {period.hours.map((h) => (
                <button
                  key={h}
                  type="button"
                  aria-pressed={h === hour}
                  aria-label={`${hourText(h)} to ${hourText(h + 1)}`}
                  onClick={() => onHour(h)}
                  className={`h-12 cursor-pointer rounded-full font-medium tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
                    h === hour
                      ? "bg-blue-700 text-white"
                      : "bg-blue-50 text-blue-700 hover:bg-blue-100"
                  }`}
                >
                  {hourText(h)}
                </button>
              ))}
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}
