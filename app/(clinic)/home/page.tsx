"use client";

import ListCell from "@/component/clinic/ListCell";
import Revenue from "@/component/clinic/Revenue";
import StatTile from "@/component/clinic/StatTile";
import Dropdown from "@/component/Dropdown";
import { ClinicDashboardBody } from "@/component/skeletons/staff";
import {
  AppointmentStatus,
  PaymentStatus,
} from "@/prisma/generated/prisma/enums";
import { ClinicAppointment } from "@/types";
import { clinicToday } from "@/utils/clinicTime";
import { formatDate } from "@/utils/formatDate";
import { readPaymentIds } from "@/utils/paymentIds";
import { slotText } from "@/utils/slotText";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

const COLUMNS =
  "lg:grid lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1.4fr)_minmax(0,1.3fr)_9.5rem_minmax(0,1fr)_6.5rem] lg:items-center lg:gap-6";

const STATUS_STYLE: Record<AppointmentStatus, string> = {
  CONFIRMED: "border-green-300 bg-green-100 text-green-800",
  PENDING: "border-amber-300 bg-amber-100 text-amber-900",
  REJECTED: "border-red-300 bg-red-100 text-red-800",
};

const PAYMENT_LABEL: Record<PaymentStatus, { text: string; style: string }> = {
  PAID: { text: "Paid", style: "text-green-800" },
  CREATED: { text: "Unpaid", style: "text-amber-800" },
  FAILED: { text: "Failed", style: "text-red-700" },
};

const METHOD_LABEL = { online: "Online", cash: "Cash", other: "Other" };

/** Opens the payment in the Razorpay dashboard, where refunds are made. */
function PaymentLink({ id }: { id: string }) {
  return (
    <a
      href={`https://dashboard.razorpay.com/app/payments/${id}`}
      target="_blank"
      rel="noreferrer"
      aria-label={`Open payment ${id} in Razorpay`}
      className="block text-xs break-all text-blue-700 underline-offset-4 hover:underline"
    >
      {id}
    </a>
  );
}

type View = "upcoming" | "pending" | "refunds" | "all";

// Until it is paid, an online booking can only be cancelled
const isUnpaidOnline = (a: ClinicAppointment) =>
  a.paymentMethod === "online" && a.paymentStatus !== "PAID";

const isRefundDue = (a: ClinicAppointment) =>
  a.status === "REJECTED" && a.paymentStatus === "PAID" && !a.refundedAt;

/** Second payments for the same booking that were not returned yet */
const extraDue = (a: ClinicAppointment) =>
  readPaymentIds(a.payment?.razorpayPaymentId).extra.filter((p) => !p.refunded);

const amountText = (a: ClinicAppointment) => {
  const paise = a.payment?.amount ?? a.cashAmount;
  return paise == null ? null : `₹${(paise / 100).toLocaleString("en-IN")}`;
};

function paymentLabel(a: ClinicAppointment) {
  if (a.refundedAt) return { text: "Refunded", style: "text-slate-700" };
  if (isRefundDue(a)) return { text: "Refund due", style: "text-red-700" };
  return PAYMENT_LABEL[a.paymentStatus];
}

export default function HomePage() {
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [today, setToday] = useState("");
  const [appointments, setAppointments] = useState<ClinicAppointment[]>([]);
  const [view, setView] = useState<View>("upcoming");
  const [search, setSearch] = useState("");
  const [savingId, setSavingId] = useState<number | null>(null);
  // Changing the key makes the revenue tile load again
  const [revenueKey, setRevenueKey] = useState(0);

  const loadAppointments = useCallback(async () => {
    try {
      const response = await fetch("/api/getAllAppointment");
      if (!response.ok) throw new Error("Request failed");
      const data = await response.json();
      setAppointments(data.data);
      setToday(clinicToday());
      setFailed(false);
    } catch (error) {
      console.log(error);
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAppointments();
  }, [loadAppointments]);

  const save = async (
    id: number,
    url: string,
    body: object,
    success: string,
  ) => {
    setSavingId(id);
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });
      if (res.ok) {
        toast.success(success);
      } else {
        const data = await res.json();
        toast.error(data.error);
      }
      // Also after a refusal: the patient may have changed the booking
      await loadAppointments();
      setRevenueKey((key) => key + 1);
    } catch (error) {
      console.log(error);
      toast.error("Could not save the change. Please try again.");
    } finally {
      setSavingId(null);
    }
  };

  const updateStatus = (id: number, status: AppointmentStatus) =>
    save(
      id,
      "/api/updateStatus",
      { id, status },
      "Appointment status updated",
    );

  const markCashAsPaid = (id: number) =>
    save(id, "/api/markCashPaid", { id }, "Cash payment recorded");

  const markRefunded = (a: ClinicAppointment) => {
    const amount = amountText(a);
    if (
      window.confirm(
        `Have you already returned ${amount ?? "the money"} to ${a.patientName}? This only records the refund. It cannot be undone.`,
      )
    ) {
      save(a.id, "/api/markRefunded", { id: a.id }, "Refund recorded");
    }
  };

  const markExtraRefunded = (a: ClinicAppointment, paymentId: string) => {
    if (
      window.confirm(
        `Have you already returned the second payment ${paymentId} (${amountText(a)}) to ${a.patientName}? This only records the refund. It cannot be undone.`,
      )
    ) {
      save(
        a.id,
        "/api/markRefunded",
        { id: a.id, extraPaymentId: paymentId },
        "Refund recorded",
      );
    }
  };

  const inView: Record<View, ClinicAppointment[]> = {
    upcoming: appointments.filter((a) => a.date >= today),
    pending: appointments.filter(
      (a) => a.status === "PENDING" && !isUnpaidOnline(a),
    ),
    refunds: appointments.filter(
      (a) => isRefundDue(a) || extraDue(a).length > 0,
    ),
    all: appointments,
  };
  const views: { id: View; label: string }[] = [
    { id: "upcoming", label: "Upcoming" },
    { id: "pending", label: "To confirm" },
    { id: "refunds", label: "Refunds due" },
    { id: "all", label: "All" },
  ];
  const todayCount = appointments.filter(
    (a) => a.date === today && a.status !== "REJECTED",
  ).length;

  const query = search.trim().toLowerCase();
  const visible = inView[view]
    .filter((a) =>
      [a.patientName, a.doctor.name].some((value) =>
        value.toLowerCase().includes(query),
      ),
    )
    // Slot times are text such as "9:00 - 10:00", so compare the hour as a number
    .sort(
      (a, b) =>
        a.date.localeCompare(b.date) ||
        parseInt(a.slotTime, 10) - parseInt(b.slotTime, 10),
    );

  const emptyMessage = query
    ? `No appointments match “${search.trim()}”.`
    : {
        upcoming: "No upcoming appointments.",
        pending: "Nothing is waiting to be confirmed.",
        refunds: "No refunds are due.",
        all: "No appointments yet. New bookings will show up here.",
      }[view];

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 text-slate-900 sm:px-6">
      <h1 className="mb-6 text-3xl font-bold tracking-tight">Dashboard</h1>

      {loading && <ClinicDashboardBody />}

      {!loading && failed && (
        <div className="rounded-2xl border border-slate-200 bg-white px-6 py-14 text-center">
          <p className="text-lg font-medium">Could not load the appointments</p>
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              loadAppointments();
            }}
            className="mt-4 h-11 cursor-pointer rounded-xl border border-slate-300 px-5 font-medium hover:bg-slate-50"
          >
            Try again
          </button>
        </div>
      )}

      {!loading && !failed && (
        <>
          {/* The 1px gaps show the background as divider lines */}
          <div className="mb-10 grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-slate-200 bg-slate-200 sm:grid-cols-2 lg:grid-cols-4">
            <StatTile label="Today" value={todayCount} />
            <StatTile label="To confirm" value={inView.pending.length} />
            <StatTile label="All appointments" value={appointments.length} />
            <Revenue key={revenueKey} />
          </div>

          <h2 className="mb-4 text-xl font-bold">Appointments</h2>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1 rounded-xl bg-slate-100 p-1">
              {views.map(({ id, label }) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={view === id}
                  onClick={() => setView(id)}
                  className={`h-9 cursor-pointer rounded-lg px-3 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-blue-700 sm:px-4 ${
                    view === id
                      ? "bg-white text-blue-800 shadow-sm"
                      : "text-slate-700 hover:text-slate-900"
                  }`}
                >
                  {label}{" "}
                  <span className="tabular-nums">{inView[id].length}</span>
                </button>
              ))}
            </div>
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search appointments"
              placeholder="Search by patient or doctor"
              className="h-11 w-full rounded-xl border border-slate-300 bg-white px-4 placeholder:text-slate-500 focus:border-blue-700 focus:ring-4 focus:ring-blue-100 focus:outline-none sm:max-w-xs"
            />
          </div>

          {/* Nothing is cut off here, so the status list can open past the edge */}
          <div className="rounded-2xl border border-slate-200 bg-white">
            <div
              aria-hidden="true"
              className={`hidden rounded-t-2xl border-b border-slate-200 bg-slate-50 px-6 py-3 text-sm font-medium text-slate-600 ${COLUMNS}`}
            >
              <span>Patient</span>
              <span>Doctor</span>
              <span>Date and time</span>
              <span>Status</span>
              <span>Payment</span>
              <span />
            </div>

            <ul className="divide-y divide-slate-200">
              {visible.map((a) => {
                const payment = paymentLabel(a);
                const amount = amountText(a);
                const paymentId = readPaymentIds(
                  a.payment?.razorpayPaymentId,
                ).main;
                const secondPayments = extraDue(a);
                const canMarkPaid =
                  a.paymentMethod === "cash" &&
                  a.paymentStatus !== "PAID" &&
                  a.status !== "REJECTED";
                return (
                  <li
                    key={a.id}
                    className={`flex flex-col gap-3 px-6 py-5 transition-colors last:rounded-b-2xl hover:bg-slate-50 max-lg:first:rounded-t-2xl lg:py-4 ${COLUMNS}`}
                  >
                    <ListCell label="Patient">
                      <p className="truncate font-medium">{a.patientName}</p>
                      {a.patient.phonenumber && (
                        <a
                          href={`tel:${a.patient.phonenumber.replace(/[^+\d]/g, "")}`}
                          className="text-sm text-blue-700 underline-offset-4 hover:underline"
                        >
                          {a.patient.phonenumber}
                        </a>
                      )}
                    </ListCell>

                    <ListCell label="Doctor">
                      <p className="truncate">Dr. {a.doctor.name}</p>
                    </ListCell>

                    <ListCell label="Date and time">
                      <p>{a.date === today ? "Today" : formatDate(a.date)}</p>
                      <p className="text-sm text-slate-600 tabular-nums">
                        {slotText(a.slotTime)}
                      </p>
                    </ListCell>

                    <ListCell label="Status">
                      <Dropdown
                        label={`Status for ${a.patientName}`}
                        options={[
                          {
                            value: AppointmentStatus.PENDING,
                            label: "Pending",
                            disabled: isUnpaidOnline(a),
                          },
                          {
                            value: AppointmentStatus.CONFIRMED,
                            label: "Confirmed",
                            disabled: isUnpaidOnline(a),
                          },
                          {
                            value: AppointmentStatus.REJECTED,
                            label: "Cancelled",
                          },
                        ]}
                        value={a.status}
                        disabled={savingId === a.id || a.refundedAt !== null}
                        onChange={(status) =>
                          updateStatus(a.id, status as AppointmentStatus)
                        }
                        className="ml-auto w-36 lg:ml-0"
                        buttonClassName={`h-9 w-full rounded-lg border px-3 text-sm font-medium focus-visible:outline-2 focus-visible:outline-blue-700 disabled:cursor-not-allowed disabled:opacity-60 ${STATUS_STYLE[a.status]}`}
                        panelClassName="right-0 w-44 lg:right-auto lg:left-0"
                      />
                      {a.status === "REJECTED" && a.cancelledBy && (
                        <p className="mt-1 text-sm text-slate-600">
                          {a.cancelledBy === "PATIENT"
                            ? "By the patient"
                            : "By the clinic"}
                        </p>
                      )}
                    </ListCell>

                    <ListCell label="Payment">
                      <p className={`font-medium ${payment.style}`}>
                        {payment.text}
                      </p>
                      <p className="text-sm text-slate-600">
                        {amount && `${amount} `}
                        {METHOD_LABEL[a.paymentMethod]}
                      </p>
                      {paymentId && <PaymentLink id={paymentId} />}
                      {secondPayments.map((p) => (
                        <div key={p.id} className="mt-1">
                          <p className="text-sm font-medium text-red-700">
                            Paid twice, refund this one
                          </p>
                          <PaymentLink id={p.id} />
                        </div>
                      ))}
                    </ListCell>

                    <div className="flex flex-col gap-2 empty:hidden">
                      {canMarkPaid && (
                        <button
                          type="button"
                          disabled={savingId === a.id}
                          onClick={() => markCashAsPaid(a.id)}
                          aria-label={`Mark ${a.patientName}'s cash payment as paid`}
                          className="h-10 cursor-pointer rounded-lg border border-slate-300 text-sm font-medium text-blue-700 transition-colors hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-blue-700 disabled:cursor-wait disabled:opacity-60"
                        >
                          Mark paid
                        </button>
                      )}
                      {isRefundDue(a) && (
                        <button
                          type="button"
                          disabled={savingId === a.id}
                          onClick={() => markRefunded(a)}
                          aria-label={`Record the refund to ${a.patientName}`}
                          className="h-10 cursor-pointer rounded-lg border border-slate-300 text-sm font-medium text-blue-700 transition-colors hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-blue-700 disabled:cursor-wait disabled:opacity-60"
                        >
                          Refunded
                        </button>
                      )}
                      {secondPayments.map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          disabled={savingId === a.id}
                          onClick={() => markExtraRefunded(a, p.id)}
                          aria-label={`Record the refund of ${a.patientName}'s second payment`}
                          className="h-10 cursor-pointer rounded-lg border border-slate-300 text-sm font-medium text-blue-700 transition-colors hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-blue-700 disabled:cursor-wait disabled:opacity-60"
                        >
                          2nd refunded
                        </button>
                      ))}
                    </div>
                  </li>
                );
              })}
            </ul>

            {visible.length === 0 && (
              <p className="px-6 py-14 text-center text-slate-600">
                {emptyMessage}
              </p>
            )}
          </div>
        </>
      )}
    </main>
  );
}
