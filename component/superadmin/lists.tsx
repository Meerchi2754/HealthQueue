import StatTile from "@/component/clinic/StatTile";
import AccountStatus from "@/component/superadmin/AccountStatus";
import AdminMenu from "@/component/superadmin/AdminMenu";
import DataTable from "@/component/superadmin/DataTable";
import { Pager, SearchBox } from "@/component/superadmin/ListControls";
import {
  getAllAppointments,
  getClinics,
  getDoctors,
  getMonthlyRevenue,
  getOverview,
  getPatients,
  getSuperAdmins,
  ListFilter,
} from "@/services/superadmin/platform";
import {
  OverviewTilesSkeleton,
  TableSkeleton,
} from "@/component/skeletons/superadmin";
import { joinedText, monthText, rupees } from "@/utils/adminText";
import { formatDate } from "@/utils/formatDate";
import { slotText } from "@/utils/slotText";
import Link from "next/link";
import { Suspense } from "react";

const LINK = "font-medium text-blue-700 underline-offset-4 hover:underline";

function Contact({ email, phone }: { email: string; phone: string | null }) {
  return (
    <>
      <p>{email}</p>
      {phone && <p className="text-slate-600">{phone}</p>}
    </>
  );
}

export function PageTitle({
  title,
  detail,
  children,
}: {
  title: string;
  detail?: string;
  /** Buttons at the end of the line */
  children?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
        {detail && <p className="mt-1 text-slate-600">{detail}</p>}
      </div>
      {children && <div className="flex items-center gap-3">{children}</div>}
    </div>
  );
}

// Each part below is a pair: the exported one shows a skeleton until the other
// has its data, so a slow list never holds up the rest of the page

/** The main numbers, for the whole platform or one clinic. */
export function OverviewTiles({ clinicId }: { clinicId?: number }) {
  return (
    <Suspense fallback={<OverviewTilesSkeleton count={clinicId ? 5 : 6} />}>
      <OverviewData clinicId={clinicId} />
    </Suspense>
  );
}

async function OverviewData({ clinicId }: { clinicId?: number }) {
  const data = await getOverview(clinicId);
  return (
    // The 1px gaps show the background as divider lines
    <div className="mb-10 grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-slate-200 bg-slate-200 sm:grid-cols-2 xl:grid-cols-3">
      <StatTile
        label="Revenue"
        value={rupees(data.online + data.cash)}
        detail={`${rupees(data.online)} online, ${rupees(data.cash)} cash`}
      />
      {clinicId === undefined && (
        <StatTile label="Clinics" value={data.clinics} />
      )}
      <StatTile label="Doctors" value={data.doctors} />
      {clinicId === undefined ? (
        <StatTile
          label="Patients"
          value={data.registeredPatients}
          detail={`${data.patients} have booked`}
        />
      ) : (
        <StatTile label="Patients who booked" value={data.patients} />
      )}
      <StatTile label="Appointments" value={data.appointments} />
      <StatTile label="Refunds due" value={data.refundsDue} />
    </div>
  );
}

export function ClinicList() {
  return (
    <Suspense fallback={<TableSkeleton columns={7} />}>
      <ClinicRows />
    </Suspense>
  );
}

async function ClinicRows() {
  const { clinics, unlinked } = await getClinics();
  const rows = clinics.map((clinic) => ({
    key: clinic.id as React.Key,
    cells: [
      <Link
        key="name"
        href={`/superadmin/clinics/${clinic.id}`}
        className={LINK}
      >
        {clinic.name}
      </Link>,
      <Contact key="contact" email={clinic.email} phone={clinic.phonenumber} />,
      clinic.doctors,
      clinic.totals.patients,
      clinic.totals.appointments,
      rupees(clinic.totals.online),
      rupees(clinic.totals.cash),
      <strong key="total">
        {rupees(clinic.totals.online + clinic.totals.cash)}
      </strong>,
      joinedText(clinic.createdAt),
      <AccountStatus key="status" account={clinic} kind="clinic" />,
    ],
  }));
  // Shown so the list always adds up to the platform's totals
  if (unlinked.doctors > 0 || unlinked.totals.appointments > 0) {
    rows.push({
      key: "unlinked",
      cells: [
        <span key="name" className="text-slate-600">
          Doctors without a clinic
        </span>,
        "–",
        unlinked.doctors,
        unlinked.totals.patients,
        unlinked.totals.appointments,
        rupees(unlinked.totals.online),
        rupees(unlinked.totals.cash),
        <strong key="total">
          {rupees(unlinked.totals.online + unlinked.totals.cash)}
        </strong>,
        "–",
        "–",
      ],
    });
  }

  return (
    <DataTable
      caption="Clinics"
      columns={[
        { label: "Clinic" },
        { label: "Contact" },
        { label: "Doctors", number: true },
        { label: "Patients", number: true },
        { label: "Appointments", number: true },
        { label: "Online", number: true },
        { label: "Cash", number: true },
        { label: "Revenue", number: true },
        { label: "Joined" },
        { label: "Account" },
      ]}
      rows={rows}
      empty="No clinics yet."
    />
  );
}

export function DoctorList({ clinicId }: { clinicId?: number }) {
  return (
    <Suspense fallback={<TableSkeleton columns={7} />}>
      <DoctorRows clinicId={clinicId} />
    </Suspense>
  );
}

async function DoctorRows({ clinicId }: { clinicId?: number }) {
  const doctors = await getDoctors(clinicId);
  return (
    <DataTable
      caption="Doctors"
      columns={[
        { label: "Doctor" },
        { label: "Clinic" },
        { label: "Contact" },
        { label: "Fee", number: true },
        { label: "Bookings" },
        { label: "Patients", number: true },
        { label: "Appointments", number: true },
        { label: "Revenue", number: true },
        { label: "Account" },
      ]}
      rows={doctors.map((doctor) => {
        const details = doctor.doctorDetails;
        return {
          key: doctor.id,
          cells: [
            <div key="name">
              <p className="font-medium">Dr. {doctor.name}</p>
              {details?.speciality && (
                <p className="text-slate-600">{details.speciality}</p>
              )}
            </div>,
            details?.clinic ? (
              <Link
                key="clinic"
                href={`/superadmin/clinics/${details.clinic.id}`}
                className={LINK}
              >
                {details.clinic.name}
              </Link>
            ) : (
              "No clinic"
            ),
            <Contact
              key="contact"
              email={doctor.email}
              phone={doctor.phonenumber}
            />,
            details?.fees != null ? rupees(details.fees) : "–",
            details?.isAvailable ? "Open" : "Closed",
            doctor.totals.patients,
            doctor.totals.appointments,
            <strong key="revenue">
              {rupees(doctor.totals.online + doctor.totals.cash)}
            </strong>,
            <AccountStatus key="status" account={doctor} kind="doctor" />,
          ],
        };
      })}
      empty="No doctors yet."
    />
  );
}

export function PatientList(filter: ListFilter) {
  return (
    <>
      <SearchBox label="Search by name, email or phone" query={filter.query} />
      {/* A new key shows the skeleton again for each search and page */}
      <Suspense
        key={`${filter.query} ${filter.page}`}
        fallback={<TableSkeleton columns={6} />}
      >
        <PatientRows {...filter} />
      </Suspense>
    </>
  );
}

async function PatientRows(filter: ListFilter) {
  const { total, patients } = await getPatients(filter);
  return (
    <>
      <DataTable
        caption="Patients"
        columns={[
          { label: "Patient" },
          { label: "Contact" },
          { label: "Appointments", number: true },
          { label: "Paid", number: true },
          { label: "Joined" },
          { label: "Account" },
        ]}
        rows={patients.map((patient) => ({
          key: patient.id,
          cells: [
            <span key="name" className="font-medium">
              {patient.name}
            </span>,
            <Contact
              key="contact"
              email={patient.email}
              phone={patient.phonenumber}
            />,
            patient.totals.appointments,
            rupees(patient.totals.online + patient.totals.cash),
            joinedText(patient.createdAt),
            <AccountStatus key="status" account={patient} kind="patient" />,
          ],
        }))}
        empty={filter.query ? "No patients match." : "No patients yet."}
      />
      <Pager total={total} page={filter.page} query={filter.query} />
    </>
  );
}

const STATUS = {
  CONFIRMED: { text: "Confirmed", style: "bg-green-100 text-green-800" },
  PENDING: { text: "Pending", style: "bg-amber-100 text-amber-900" },
  REJECTED: { text: "Cancelled", style: "bg-red-100 text-red-800" },
};
const PAYMENT = { PAID: "Paid", CREATED: "Unpaid", FAILED: "Not paid" };
const METHOD = { online: "Online", cash: "Cash", other: "Other" };

export function AppointmentList(filter: ListFilter) {
  return (
    <>
      <SearchBox label="Search by patient or doctor" query={filter.query} />
      <Suspense
        key={`${filter.query} ${filter.page}`}
        fallback={<TableSkeleton columns={7} />}
      >
        <AppointmentRows {...filter} />
      </Suspense>
    </>
  );
}

async function AppointmentRows(filter: ListFilter) {
  const { total, appointments } = await getAllAppointments(filter);
  return (
    <>
      <DataTable
        caption="Appointments"
        columns={[
          { label: "Patient" },
          { label: "Doctor" },
          { label: "Clinic" },
          { label: "Date and time" },
          { label: "Status" },
          { label: "Payment" },
          { label: "Amount", number: true },
        ]}
        rows={appointments.map((a) => {
          const paise = a.payment?.amount ?? a.cashAmount;
          const refundDue =
            a.status === "REJECTED" && a.paymentStatus === "PAID";
          return {
            key: a.id,
            cells: [
              <span key="name" className="font-medium">
                {a.patientName}
              </span>,
              `Dr. ${a.doctor.name}`,
              a.doctor.doctorDetails?.clinic?.name ?? "No clinic",
              <div key="date">
                <p>{formatDate(a.date)}</p>
                <p className="text-slate-600">{slotText(a.slotTime)}</p>
              </div>,
              <span
                key="status"
                className={`rounded-full px-2.5 py-1 font-medium ${STATUS[a.status].style}`}
              >
                {STATUS[a.status].text}
              </span>,
              <div key="payment">
                <p>
                  {a.refundedAt
                    ? "Refunded"
                    : refundDue
                      ? "Refund due"
                      : PAYMENT[a.paymentStatus]}
                </p>
                <p className="text-slate-600">{METHOD[a.paymentMethod]}</p>
              </div>,
              paise == null ? "–" : rupees(paise / 100),
            ],
          };
        })}
        empty={filter.query ? "No appointments match." : "No appointments yet."}
      />
      <Pager total={total} page={filter.page} query={filter.query} />
    </>
  );
}

export function RevenueList({ clinicId }: { clinicId?: number }) {
  return (
    <Suspense fallback={<TableSkeleton columns={5} rows={3} />}>
      <RevenueRows clinicId={clinicId} />
    </Suspense>
  );
}

async function RevenueRows({ clinicId }: { clinicId?: number }) {
  const months = await getMonthlyRevenue(clinicId);
  return (
    <DataTable
      caption="Revenue by month"
      columns={[
        { label: "Month of visit" },
        { label: "Appointments", number: true },
        { label: "Online", number: true },
        { label: "Cash", number: true },
        { label: "Revenue", number: true },
      ]}
      rows={months.map((month) => ({
        key: month.month,
        cells: [
          monthText(month.month),
          month.appointments,
          rupees(month.online),
          rupees(month.cash),
          <strong key="total">{rupees(month.online + month.cash)}</strong>,
        ],
      }))}
      empty="No appointments yet."
    />
  );
}

export function SuperAdminList() {
  return (
    <Suspense fallback={<TableSkeleton columns={5} rows={3} />}>
      <SuperAdminRows />
    </Suspense>
  );
}

async function SuperAdminRows() {
  const admins = await getSuperAdmins();
  return (
    <DataTable
      caption="Superadmins"
      columns={[
        { label: "Name" },
        { label: "Email" },
        { label: "Joined" },
        { label: "Access" },
        { label: "Options", number: true },
      ]}
      rows={admins.map((admin) => ({
        key: admin.id,
        cells: [
          <span key="name" className="font-medium">
            {admin.name}
            {admin.isYou && (
              <span className="font-normal text-slate-600"> (you)</span>
            )}
          </span>,
          admin.email,
          joinedText(admin.createdAt),
          <span
            key="access"
            className={`rounded-full px-2.5 py-1 font-medium ${
              admin.isActive
                ? "bg-green-100 text-green-800"
                : "bg-red-100 text-red-800"
            }`}
          >
            {admin.isActive ? "Active" : "Paused"}
          </span>,
          <AdminMenu key="options" admin={admin} />,
        ],
      }))}
      empty="No superadmins yet."
    />
  );
}
