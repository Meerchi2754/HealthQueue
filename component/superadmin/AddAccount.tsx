"use client";

import AuthField from "@/component/authField";
import PhoneField from "@/component/PhoneField";
import { AccountFormErrors } from "@/validation/accountSchema";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

export const ADD_BUTTON =
  "h-10 shrink-0 cursor-pointer rounded-lg bg-blue-700 px-4 text-sm font-medium text-white transition-colors hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700";

type Kind = "clinic" | "patient" | "superadmin";

const URLS = {
  clinic: "/api/superadmin/clinics",
  patient: "/api/superadmin/patients",
  superadmin: "/api/superadmin/admins",
};

function AccountForm({
  kind,
  onClose,
  onSaved,
}: {
  kind: Kind;
  onClose: () => void;
  onSaved: (name: string) => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<AccountFormErrors>({});
  const [formError, setFormError] = useState("");

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const values = Object.fromEntries(new FormData(e.currentTarget));
    setSaving(true);
    setErrors({});
    setFormError("");
    try {
      const res = await fetch(URLS[kind], {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      if (res.ok) {
        onSaved(String(values.name));
        return;
      }
      const data = await res.json();
      if (data.message && typeof data.message === "object") {
        setErrors(data.message);
        setFormError("Please check the highlighted fields.");
      } else {
        setFormError(data.error ?? "Could not save the account.");
      }
    } catch {
      setFormError("Could not reach the server. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      aria-labelledby="account-form-title"
      className="ml-auto h-dvh max-h-none w-full max-w-lg bg-white text-slate-900 shadow-2xl backdrop:bg-slate-900/40"
    >
      <form onSubmit={handleSubmit} className="flex h-full flex-col">
        <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-6 py-5">
          <h2 id="account-form-title" className="text-xl font-bold">
            Add a {kind}
          </h2>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            className="cursor-pointer rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-blue-700"
          >
            Close
          </button>
        </div>

        <div className="flex flex-1 flex-col gap-5 overflow-y-auto px-6 py-6">
          <AuthField
            label={kind === "clinic" ? "Clinic name" : "Full name"}
            name="name"
            autoComplete="off"
            errors={errors.name}
          />
          <AuthField
            label="Email"
            name="email"
            type="email"
            autoComplete="off"
            errors={errors.email}
          />
          {kind === "patient" && (
            <PhoneField
              label="Phone"
              name="phonenumber"
              errors={errors.phonenumber}
            />
          )}
          {kind === "clinic" && (
            <AuthField
              label="Phone (optional)"
              name="phonenumber"
              type="tel"
              autoComplete="off"
              required={false}
              errors={errors.phonenumber}
            />
          )}
          <AuthField
            label="Password"
            name="password"
            type="password"
            autoComplete="new-password"
            hint={
              kind === "superadmin"
                ? "At least 12 characters. They can see and change everything here."
                : `For the ${kind}'s own login. 8 to 12 characters, with an uppercase letter, a lowercase letter, a number and a special character.`
            }
            errors={errors.password}
          />
        </div>

        <div className="border-t border-slate-200 px-6 py-4">
          {formError && (
            <p role="alert" className="mb-3 text-sm text-red-700">
              {formError}
            </p>
          )}
          <button
            type="submit"
            disabled={saving}
            className="h-12 w-full cursor-pointer rounded-xl bg-blue-700 font-medium text-white transition-colors hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 disabled:cursor-not-allowed disabled:bg-slate-500"
          >
            {saving ? "Saving..." : `Add ${kind}`}
          </button>
        </div>
      </form>
    </dialog>
  );
}

/** A button that opens the form for a new clinic or patient. */
export default function AddAccount({ kind }: { kind: Kind }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={ADD_BUTTON}>
        Add {kind}
      </button>
      {open && (
        <AccountForm
          kind={kind}
          onClose={() => setOpen(false)}
          onSaved={(name) => {
            setOpen(false);
            toast.success(`${name} added`);
            router.refresh();
          }}
        />
      )}
    </>
  );
}
