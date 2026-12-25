import AddAccount from "@/component/superadmin/AddAccount";
import {
  ListSearchParams,
  readListParams,
} from "@/component/superadmin/ListControls";
import { PatientList, PageTitle } from "@/component/superadmin/lists";

export default async function PatientsPage({
  searchParams,
}: {
  searchParams: ListSearchParams;
}) {
  return (
    <>
      <PageTitle title="Patients">
        <AddAccount kind="patient" />
      </PageTitle>
      <PatientList {...await readListParams(searchParams)} />
    </>
  );
}
