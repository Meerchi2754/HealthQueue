import AddAccount from "@/component/superadmin/AddAccount";
import { ClinicList, PageTitle } from "@/component/superadmin/lists";

export default function ClinicsPage() {
  return (
    <>
      <PageTitle title="Clinics">
        <AddAccount kind="clinic" />
      </PageTitle>
      <ClinicList />
    </>
  );
}
