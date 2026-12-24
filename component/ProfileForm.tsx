"use client";

import AuthField from "@/component/authField";
import PhoneField from "@/component/PhoneField";
import { ProfileFormErrors } from "@/validation/profileFormSchema";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

export default function ProfileForm({
  name,
  phonenumber,
}: {
  name: string;
  phonenumber: string | null;
}) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<ProfileFormErrors>({});
  const [formError, setFormError] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const values = Object.fromEntries(new FormData(e.currentTarget));
    setSaving(true);
    setErrors({});
    setFormError("");
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data.message) setErrors(data.message);
        else setFormError(data.error);
        return;
      }
      toast.success("Details saved");
      router.refresh();
    } catch {
      setFormError("Could not reach the server. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <AuthField
        label="Full name"
        name="name"
        autoComplete="name"
        defaultValue={name}
        errors={errors.name}
      />
      <PhoneField
        label="Phone"
        name="phonenumber"
        defaultValue={phonenumber ?? ""}
        hint="The clinic calls this number if something changes."
        errors={errors.phonenumber}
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
        {saving ? "Saving..." : "Save details"}
      </button>
    </form>
  );
}
