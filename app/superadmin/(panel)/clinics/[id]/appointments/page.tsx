import {
  ListSearchParams,
  readListParams,
} from "@/component/superadmin/ListControls";
import { AppointmentList, PageTitle } from "@/component/superadmin/lists";
import { ClinicParams, readClinic } from "@/utils/readClinic";

export default async function ClinicAppointmentsPage({
  params,
  searchParams,
}: {
  params: ClinicParams;
  searchParams: ListSearchParams;
}) {
  const clinic = await readClinic(params);
  return (
    <>
      <PageTitle title="Appointments" detail={clinic.name} />
      <AppointmentList clinicId={clinic.id} {...await readListParams(searchParams)} />
    </>
  );
}
