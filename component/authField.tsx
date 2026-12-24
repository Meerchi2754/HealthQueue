"use client";

import { useState } from "react";

type AuthFieldProps = {
  label: string;
  name: string;
  hint?: string;
  errors?: string[];
} & Omit<React.ComponentProps<"input">, "id" | "className">;

export default function AuthField({
  label,
  name,
  type = "text",
  required = true,
  hint,
  errors,
  ...inputProps
}: AuthFieldProps) {
  const [visible, setVisible] = useState(false);
  const isPassword = type === "password";
  const error = errors?.[0];
  const messageId = `${name}-message`;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={name} className="text-sm font-medium text-slate-800">
        {label}
      </label>
      <div className="relative">
        <input
          {...inputProps}
          id={name}
          name={name}
          type={isPassword && visible ? "text" : type}
          required={required}
          aria-invalid={Boolean(error)}
          aria-describedby={error || hint ? messageId : undefined}
          className={`h-12 w-full rounded-xl border bg-white px-4 text-base text-slate-900 transition-colors placeholder:text-slate-500 focus:ring-4 focus:outline-none ${
            isPassword ? "pr-18" : ""
          } ${
            error
              ? "border-red-600 focus:ring-red-100"
              : "border-slate-300 hover:border-slate-400 focus:border-blue-700 focus:ring-blue-100"
          }`}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            aria-label={visible ? "Hide password" : "Show password"}
            className="absolute inset-y-1.5 right-1.5 cursor-pointer rounded-lg px-3 text-sm font-medium text-blue-700 hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-blue-700"
          >
            {visible ? "Hide" : "Show"}
          </button>
        )}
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
