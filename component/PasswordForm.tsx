"use client";

import AuthField from "@/component/authField";
import { PasswordFormErrors } from "@/validation/passwordFormSchema";
import { useState } from "react";
import { toast } from "sonner";

export default function PasswordForm({
  url = "/api/changePassword",
  hint = "8 to 12 characters, with an uppercase letter, a lowercase letter, a number and a special character",
  onSaved,
}: {
  /** Where the passwords are sent */
  url?: string;
  /** The rules for the new password */
  hint?: string;
  onSaved?: () => void;
}) {
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<PasswordFormErrors>({});
  const [formError, setFormError] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const { currentPassword, newPassword, repeatPassword } = Object.fromEntries(
      new FormData(form),
    );
    setErrors({});
    setFormError("");
    if (newPassword !== repeatPassword) {
      setErrors({ repeatPassword: ["The passwords do not match."] });
      return;
    }

    setSaving(true);
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data.message) setErrors(data.message);
        else setFormError(data.error);
        return;
      }
      form.reset();
      toast.success("Password changed");
      onSaved?.();
    } catch {
      setFormError("Could not reach the server. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <AuthField
        label="Current password"
        name="currentPassword"
        type="password"
        autoComplete="current-password"
        errors={errors.currentPassword}
      />
      <AuthField
        label="New password"
        name="newPassword"
        type="password"
        autoComplete="new-password"
        hint={hint}
        errors={errors.newPassword}
      />
      <AuthField
        label="Repeat new password"
        name="repeatPassword"
        type="password"
        autoComplete="new-password"
        errors={errors.repeatPassword}
      />
      {formError && (
        <p role="alert" className="text-sm text-red-700">
          {formError}
        </p>
      )}
      <button
        type="submit"
        disabled={saving}
        className="h-12 cursor-pointer rounded-xl px-6 sm:w-fit bg-blue-700 font-medium text-white transition-colors hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 disabled:cursor-not-allowed disabled:bg-slate-500"
      >
        {saving ? "Saving..." : "Change password"}
      </button>
    </form>
  );
}
