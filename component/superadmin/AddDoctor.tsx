"use client";

import DoctorForm from "@/component/clinic/DoctorForm";
import { ADD_BUTTON } from "@/component/superadmin/AddAccount";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

export default function AddDoctor({ clinicId }: { clinicId: number }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={ADD_BUTTON}>
        Add doctor
      </button>
      {open && (
        <DoctorForm
          doctor={null}
          clinicId={clinicId}
          onClose={() => setOpen(false)}
          onSaved={(message) => {
            setOpen(false);
            toast.success(message);
            router.refresh();
          }}
        />
      )}
    </>
  );
}
