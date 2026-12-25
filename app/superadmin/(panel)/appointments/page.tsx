import {
  ListSearchParams,
  readListParams,
} from "@/component/superadmin/ListControls";
import { AppointmentList, PageTitle } from "@/component/superadmin/lists";

export default async function AppointmentsPage({
  searchParams,
}: {
  searchParams: ListSearchParams;
}) {
  return (
    <>
      <PageTitle title="Appointments" />
      <AppointmentList {...await readListParams(searchParams)} />
    </>
  );
}
