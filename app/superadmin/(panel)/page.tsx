import AddAccount from "@/component/superadmin/AddAccount";
import {
  ClinicList,
  OverviewTiles,
  PageTitle,
} from "@/component/superadmin/lists";

export default function SuperAdminPage() {
  return (
    <>
      <PageTitle title="Overview" detail="All clinics together">
        <AddAccount kind="clinic" />
      </PageTitle>
      <OverviewTiles />
      <h2 className="mb-4 text-lg font-bold">Clinics</h2>
      <ClinicList />
    </>
  );
}
