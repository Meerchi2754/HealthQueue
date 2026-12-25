import prisma from "@/lib/prisma";
import { Prisma } from "@/prisma/generated/prisma/client";

export type Totals = {
  /** Different patients who booked */
  patients: number;
  appointments: number;
  /** In rupees. Paid and not cancelled, like the clinic's own dashboard */
  online: number;
  cash: number;
  refundsDue: number;
};

const NONE: Totals = {
  patients: 0,
  appointments: 0,
  online: 0,
  cash: 0,
  refundsDue: 0,
};

const KEPT = Prisma.sql`a."paymentStatus" = 'PAID' AND a."status" <> 'REJECTED'`;

// Amounts are stored in paise. A second payment follows the first one after a
// space, and has a colon in it once it was refunded (see utils/paymentIds.ts)
const TOTALS = Prisma.sql`
  count(DISTINCT a."patientId")::int AS "patients",
  count(*)::int AS "appointments",
  (coalesce(sum(p."amount") FILTER (WHERE ${KEPT} AND p."status" = 'PAID'), 0) / 100.0)::float8 AS "online",
  (coalesce(sum(a."cashAmount") FILTER (WHERE ${KEPT} AND a."paymentMethod" = 'cash'), 0) / 100.0)::float8 AS "cash",
  count(*) FILTER (WHERE
    (a."paymentStatus" = 'PAID' AND a."status" = 'REJECTED' AND a."refundedAt" IS NULL)
    OR p."razorpayPaymentId" ~ ' [^ :]+( |$)'
  )::int AS "refundsDue"`;

const BOOKINGS = Prisma.sql`
  "Appointment" a
  LEFT JOIN "Payment" p ON p."appointmentId" = a."id"
  LEFT JOIN "DoctorDetails" d ON d."doctorId" = a."doctorId"`;

const ofClinic = (clinicId?: number) =>
  clinicId === undefined
    ? Prisma.empty
    : Prisma.sql`WHERE d."clinicId" = ${clinicId}`;

export async function getTotals(clinicId?: number) {
  const [totals] = await prisma.$queryRaw<Totals[]>`
    SELECT ${TOTALS} FROM ${BOOKINGS} ${ofClinic(clinicId)}`;
  return totals;
}

/** Totals for each clinic, doctor or patient. Returns zeros for unknown ids. */
export async function getTotalsBy(
  group: "clinic" | "doctor" | "patient",
  clinicId?: number,
) {
  const column = {
    clinic: Prisma.sql`d."clinicId"`,
    doctor: Prisma.sql`a."doctorId"`,
    patient: Prisma.sql`a."patientId"`,
  }[group];
  const rows = await prisma.$queryRaw<(Totals & { id: number | null })[]>`
    SELECT ${column} AS "id", ${TOTALS}
    FROM ${BOOKINGS} ${ofClinic(clinicId)}
    GROUP BY 1`;
  const byId = new Map(rows.map((row) => [row.id, row]));
  return (id: number | null): Totals => byId.get(id) ?? NONE;
}

/** Totals for each month of visits, newest first. Months are like "2026-12". */
export async function getTotalsByMonth(clinicId?: number) {
  return prisma.$queryRaw<(Totals & { month: string })[]>`
    SELECT left(a."date", 7) AS "month", ${TOTALS}
    FROM ${BOOKINGS} ${ofClinic(clinicId)}
    GROUP BY 1
    ORDER BY 1 DESC`;
}
