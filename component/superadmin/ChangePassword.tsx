"use client";

import PasswordForm from "@/component/PasswordForm";
import { useEffect, useRef } from "react";

/** The side panel where a superadmin changes their own password. */
export default function ChangePassword({ onClose }: { onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      aria-labelledby="change-password-title"
      className="ml-auto h-dvh max-h-none w-full max-w-lg bg-white text-left text-base whitespace-normal text-slate-900 shadow-2xl backdrop:bg-slate-900/40"
    >
      <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-6 py-5">
        <h2 id="change-password-title" className="text-xl font-bold">
          Change password
        </h2>
        <button
          type="button"
          onClick={() => dialogRef.current?.close()}
          className="cursor-pointer rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-blue-700"
        >
          Close
        </button>
      </div>
      <div className="px-6 py-6">
        <PasswordForm
          url="/api/superadmin/changePassword"
          hint="At least 12 characters"
          onSaved={onClose}
        />
      </div>
    </dialog>
  );
}
