"use client";

import { useState } from "react";
import { Props } from "@/types";
import { useRazorpay } from "@/component/useRazorpay";
import { Gender, PaymentMethod } from "@/prisma/generated/prisma/enums";
import AuthField from "@/component/authField";
import Dropdown from "@/component/Dropdown";
import { CANCEL_HOURS } from "@/utils/cancelRule";
import { formatDate } from "@/utils/formatDate";
import { slotText } from "@/utils/slotText";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

const GENDERS = [
  { value: Gender.MALE, label: "Male" },
  { value: Gender.FEMALE, label: "Female" },
  { value: Gender.OTHER, label: "Other" },
  { value: Gender.preferNotToSay, label: "Prefer not to say" },
];

export default function BookingComponent({
  doctorId,
  slot,
  appDate,
  doctorName,
  speciality,
  fees,
  username,
}: Props) {
  const [gender, setGender] = useState<Gender>(Gender.MALE);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(
    fees ? PaymentMethod.online : PaymentMethod.cash,
  );
  const [patientName, setPatientName] = useState<string>(username ?? "");
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState("");
  const [nameError, setNameError] = useState("");
  const { initiatePayment } = useRazorpay();
  const router = useRouter();

  const handleBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    setNameError("");
    setFormError("");
    setLoading(true);

    // Validate patient name
    if (patientName.trim().length < 2 || patientName.trim().length > 60) {
      setLoading(false);
      setNameError("Use 2 to 60 characters.");
      return;
    }

    // Handle Cash Payment
    if (paymentMethod === PaymentMethod.cash) {
      try {
        const response = await fetch("/api/createCashAppointment", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            patientName,
            doctorId,
            slotTime: slot,
            date: appDate,
            gender,
            paymentMethod,
          }),
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Failed to create appointment");
        }

        setLoading(false);
        toast.success(
          "Appointment booked! Pay at clinic. Awaiting confirmation."
        );
        router.push("/history");
      } catch (error) {
        setLoading(false);
        const errorMessage = error instanceof Error ? error.message : "Failed to book appointment";
        setFormError(errorMessage);
        console.error("Cash appointment error:", error);
      }
      return;
    }

    // Handle Online Payment
    initiatePayment({
      doctorId,
      slotTime: slot,
      date: appDate,
      patientName,
      gender,
      onBooked: () => {
        toast.success("Payment received. Awaiting clinic confirmation.");
        router.push("/history");
      },
      onRefund: () => {
        setLoading(false);
        setFormError(
          "Your payment went through, but this time is no longer available. Please contact the clinic for a refund.",
        );
      },
      onError: (message) => {
        setLoading(false);
        setFormError(message);
      },
    });
  };

  const methods = [
    {
      value: PaymentMethod.online,
      label: "Pay online",
      note: fees
        ? "Your time is held for 15 minutes while you pay."
        : "Not available for this doctor.",
      disabled: !fees,
    },
    {
      value: PaymentMethod.cash,
      label: "Pay at the clinic",
      note: "Pay in cash when you arrive.",
      disabled: false,
    },
  ];

  return (
    <main className="mx-auto max-w-4xl px-4 py-10 text-slate-900 sm:px-6">
      <Link
        href="/appointment"
        className="text-sm font-medium text-blue-700 underline-offset-4 hover:underline"
      >
        Choose another time
      </Link>
      <h1 className="mt-3 mb-8 text-3xl font-bold tracking-tight">
        Confirm your appointment
      </h1>

      <div className="grid items-start gap-8 md:grid-cols-[1fr_1.3fr]">
        <section className="rounded-2xl bg-blue-50 p-6">
          <h2 className="text-xl font-bold break-words">Dr. {doctorName}</h2>
          {speciality && <p className="text-slate-600">{speciality}</p>}
          <dl className="mt-6 divide-y divide-blue-200 border-t border-blue-200">
            <div className="flex justify-between gap-4 py-3">
              <dt className="text-slate-600">Date</dt>
              <dd className="text-right font-medium">{formatDate(appDate)}</dd>
            </div>
            <div className="flex justify-between gap-4 py-3">
              <dt className="text-slate-600">Time</dt>
              <dd className="font-medium tabular-nums">{slotText(slot)}</dd>
            </div>
            <div className="flex justify-between gap-4 py-3">
              <dt className="text-slate-600">Consultation fee</dt>
              <dd className="font-medium tabular-nums">
                {fees ? `₹${fees.toLocaleString("en-IN")}` : "Ask the clinic"}
              </dd>
            </div>
          </dl>
        </section>

        <form onSubmit={handleBooking} className="flex flex-col gap-6">
          <AuthField
            label="Patient name"
            name="patientName"
            autoComplete="name"
            value={patientName}
            onChange={(e) => setPatientName(e.target.value)}
            errors={nameError ? [nameError] : undefined}
          />

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="gender"
              className="text-sm font-medium text-slate-800"
            >
              Gender
            </label>
            <Dropdown
              id="gender"
              label="Gender"
              options={GENDERS}
              value={gender}
              onChange={(value) => setGender(value as Gender)}
              buttonClassName="h-12 w-full rounded-xl border border-slate-300 bg-white px-4 transition-colors hover:border-slate-400 focus-visible:border-blue-700 focus-visible:ring-4 focus-visible:ring-blue-100 focus-visible:outline-none"
            />
          </div>

          <fieldset>
            <legend className="mb-1.5 text-sm font-medium text-slate-800">
              Payment
            </legend>
            <div className="flex flex-col gap-2">
              {methods.map((method) => (
                <label
                  key={method.value}
                  className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-300 px-4 py-3 transition-colors has-checked:border-blue-700 has-checked:bg-blue-50 has-disabled:cursor-not-allowed has-disabled:bg-slate-50"
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value={method.value}
                    checked={paymentMethod === method.value}
                    disabled={method.disabled || loading}
                    onChange={() => setPaymentMethod(method.value)}
                    className="mt-1 size-4 accent-blue-700"
                  />
                  <span>
                    <span className="block font-medium">{method.label}</span>
                    <span className="block text-sm text-slate-600">
                      {method.note}
                    </span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          {formError && (
            <div
              role="alert"
              className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800"
            >
              <p>{formError}</p>
              <Link href="/appointment" className="font-medium underline">
                See other times
              </Link>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="h-12 cursor-pointer rounded-xl bg-blue-700 font-medium text-white transition-colors hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 disabled:cursor-not-allowed disabled:bg-slate-500"
          >
            {loading
              ? paymentMethod === PaymentMethod.cash
                ? "Booking..."
                : "Opening payment..."
              : paymentMethod === PaymentMethod.cash
                ? "Book appointment"
                : `Pay ₹${fees?.toLocaleString("en-IN")} and book`}
          </button>
          <p className="-mt-3 text-sm text-slate-600">
            Cancel up to {CANCEL_HOURS} hours before your visit for a full
            refund.
          </p>
        </form>
      </div>
    </main>
  );
}
