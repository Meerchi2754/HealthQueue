import {
  ListSearchParams,
  readListParams,
} from "@/component/superadmin/ListControls";
import { PatientList, PageTitle } from "@/component/superadmin/lists";
import { ClinicParams, readClinic } from "@/utils/readClinic";

export default async function ClinicPatientsPage({
  params,
  searchParams,
}: {
  params: ClinicParams;
  searchParams: ListSearchParams;
}) {
  const clinic = await readClinic(params);
  return (
    <>
      <PageTitle title="Patients" detail={clinic.name} />
      <PatientList clinicId={clinic.id} {...await readListParams(searchParams)} />
    </>
  );
}
