import prisma from "@/lib/prisma";
import {
  getTotals,
  getTotalsBy,
  getTotalsByMonth,
} from "@/services/superadmin/totals";
import { requireSuperAdmin } from "@/utils/superAdmin";

// Every function checks the login itself, so no page can forget it

export const PAGE_SIZE = 50;

/** Which rows of a long list to show. */
export type ListFilter = { clinicId?: number; query: string; page: number };

const contains = (query: string) =>
  ({ contains: query, mode: "insensitive" }) as const;

const pageOf = (page: number) => ({
  skip: (page - 1) * PAGE_SIZE,
  take: PAGE_SIZE,
});

/** The clinics to choose from in the sidebar. */
export async function getClinicNames() {
  await requireSuperAdmin();
  return prisma.users.findMany({
    where: { role: "CLINIC" },
    select: { id: true, name: true },
    orderBy: { name: "asc" },
  });
}

export async function getClinic(id: number) {
  await requireSuperAdmin();
  return prisma.users.findFirst({
    where: { id, role: "CLINIC" },
    select: {
      id: true,
      name: true,
      email: true,
      phonenumber: true,
      isActive: true,
      createdAt: true,
    },
  });
}

export async function getOverview(clinicId?: number) {
  await requireSuperAdmin();
  const [totals, clinics, doctors, registeredPatients] = await Promise.all([
    getTotals(clinicId),
    prisma.users.count({ where: { role: "CLINIC" } }),
    prisma.users.count({
      where: { role: "DOCTOR", doctorDetails: clinicId ? { clinicId } : undefined },
    }),
    prisma.users.count({ where: { role: "PATIENT" } }),
  ]);
  return { ...totals, clinics, doctors, registeredPatients };
}

export async function getClinics() {
  await requireSuperAdmin();
  const [clinics, totalsOf, unlinkedDoctors] = await Promise.all([
    prisma.users.findMany({
      where: { role: "CLINIC" },
      select: {
        id: true,
        name: true,
        email: true,
        phonenumber: true,
        isActive: true,
        createdAt: true,
        _count: { select: { clinicDoctors: true } },
      },
      orderBy: { name: "asc" },
    }),
    getTotalsBy("clinic"),
    prisma.users.count({
      where: {
        role: "DOCTOR",
        OR: [{ doctorDetails: null }, { doctorDetails: { clinicId: null } }],
      },
    }),
  ]);
  return {
    clinics: clinics.map(({ _count, ...clinic }) => ({
      ...clinic,
      doctors: _count.clinicDoctors,
      totals: totalsOf(clinic.id),
    })),
    unlinked: { doctors: unlinkedDoctors, totals: totalsOf(null) },
  };
}

export async function getDoctors(clinicId?: number) {
  await requireSuperAdmin();
  const [doctors, totalsOf] = await Promise.all([
    prisma.users.findMany({
      where: { role: "DOCTOR", doctorDetails: clinicId ? { clinicId } : undefined },
      select: {
        id: true,
        name: true,
        email: true,
        phonenumber: true,
        isActive: true,
        doctorDetails: {
          select: {
            speciality: true,
            fees: true,
            isAvailable: true,
            clinic: { select: { id: true, name: true } },
          },
        },
      },
      orderBy: { name: "asc" },
    }),
    getTotalsBy("doctor", clinicId),
  ]);
  return doctors.map((doctor) => ({ ...doctor, totals: totalsOf(doctor.id) }));
}

/** All registered patients, or only those who booked with one clinic. */
export async function getPatients({ clinicId, query, page }: ListFilter) {
  await requireSuperAdmin();
  const where = {
    role: "PATIENT" as const,
    patientAppointments: clinicId
      ? { some: { doctor: { doctorDetails: { clinicId } } } }
      : undefined,
    OR: query
      ? [
          { name: contains(query) },
          { email: contains(query) },
          { phonenumber: contains(query) },
        ]
      : undefined,
  };
  const [total, patients, totalsOf] = await Promise.all([
    prisma.users.count({ where }),
    prisma.users.findMany({
      where,
      select: {
        id: true,
        name: true,
        email: true,
        phonenumber: true,
        isActive: true,
        createdAt: true,
      },
      orderBy: { id: "desc" },
      ...pageOf(page),
    }),
    getTotalsBy("patient", clinicId),
  ]);
  return {
    total,
    patients: patients.map((p) => ({ ...p, totals: totalsOf(p.id) })),
  };
}

export async function getAllAppointments({ clinicId, query, page }: ListFilter) {
  await requireSuperAdmin();
  const where = {
    doctor: clinicId ? { doctorDetails: { clinicId } } : undefined,
    OR: query
      ? [
          { patientName: contains(query) },
          { doctor: { name: contains(query) } },
        ]
      : undefined,
  };
  const [total, appointments] = await Promise.all([
    prisma.appointment.count({ where }),
    prisma.appointment.findMany({
      where,
      select: {
        id: true,
        patientName: true,
        date: true,
        slotTime: true,
        status: true,
        paymentMethod: true,
        paymentStatus: true,
        cashAmount: true,
        refundedAt: true,
        payment: { select: { amount: true } },
        doctor: {
          select: {
            name: true,
            doctorDetails: { select: { clinic: { select: { name: true } } } },
          },
        },
      },
      orderBy: [{ date: "desc" }, { id: "desc" }],
      ...pageOf(page),
    }),
  ]);
  return { total, appointments };
}

export async function getSuperAdmins() {
  const { id } = await requireSuperAdmin();
  const admins = await prisma.superAdmin.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      isActive: true,
      createdAt: true,
    },
    orderBy: { name: "asc" },
  });
  return admins.map((admin) => ({ ...admin, isYou: admin.id === id }));
}

export async function getMonthlyRevenue(clinicId?: number) {
  await requireSuperAdmin();
  return getTotalsByMonth(clinicId);
}
