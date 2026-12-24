"use client";

import Dropdown from "@/component/Dropdown";
import { COUNTRIES, joinPhone, splitPhone } from "@/utils/phone";
import { useState } from "react";

const COUNTRY_OPTIONS = COUNTRIES.map((c) => ({
  value: c.iso,
  label: c.name,
  detail: `+${c.code}`,
}));

/** A phone number with a country code. The form receives both as one value. */
export default function PhoneField({
  label,
  name,
  defaultValue = "",
  hint,
  errors,
}: {
  label: string;
  name: string;
  defaultValue?: string;
  hint?: string;
  errors?: string[];
}) {
  const [initial] = useState(() => splitPhone(defaultValue));
  const [country, setCountry] = useState(initial.country);
  const [number, setNumber] = useState(initial.number);
  const error = errors?.[0];
  const messageId = `${name}-message`;

  const changeNumber = (value: string) => {
    // A pasted or autofilled number may already include its country code
    if (value.trim().startsWith("+") && value.replace(/\D/g, "").length > 6) {
      const parts = splitPhone(value);
      setCountry(parts.country);
      setNumber(parts.number);
      return;
    }
    setNumber(value);
  };

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={name} className="text-sm font-medium text-slate-800">
        {label}
      </label>
      <div
        className={`flex h-12 rounded-xl border bg-white transition-colors focus-within:ring-4 ${
          error
            ? "border-red-600 focus-within:ring-red-100"
            : "border-slate-300 focus-within:border-blue-700 focus-within:ring-blue-100 hover:border-slate-400"
        }`}
      >
        <Dropdown
          label="Country code"
          searchLabel="Search countries"
          options={COUNTRY_OPTIONS}
          value={country.iso}
          onChange={(iso) =>
            setCountry(COUNTRIES.find((c) => c.iso === iso) ?? country)
          }
          buttonText={`${country.iso} +${country.code}`}
          className="shrink-0 border-r border-slate-300"
          buttonClassName="h-full rounded-l-xl px-3 font-medium text-slate-900 focus-visible:bg-blue-50 focus-visible:outline-none"
          panelClassName="left-0 w-72"
        />
        <input
          id={name}
          type="tel"
          autoComplete="tel"
          required
          value={number}
          onChange={(e) => changeNumber(e.target.value)}
          aria-invalid={Boolean(error)}
          aria-describedby={error || hint ? messageId : undefined}
          className="min-w-0 flex-1 rounded-r-xl bg-transparent px-4 text-base text-slate-900 focus:outline-none"
        />
        <input type="hidden" name={name} value={joinPhone(country, number)} />
      </div>
      {error ? (
        <p id={messageId} className="text-sm text-red-700">
          {error}
        </p>
      ) : hint ? (
        <p id={messageId} className="text-sm leading-snug text-slate-600">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
