import AccountStatus from "@/component/superadmin/AccountStatus";
import AddDoctor from "@/component/superadmin/AddDoctor";
import {
  DoctorList,
  OverviewTiles,
  PageTitle,
  RevenueList,
} from "@/component/superadmin/lists";
import { joinedText } from "@/utils/adminText";
import { ClinicParams, readClinic } from "@/utils/readClinic";

export default async function ClinicPage({ params }: { params: ClinicParams }) {
  const clinic = await readClinic(params);
  const detail = [
    clinic.email,
    clinic.phonenumber,
    `joined ${joinedText(clinic.createdAt)}`,
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <>
      <PageTitle title={clinic.name} detail={detail}>
        <AccountStatus account={clinic} kind="clinic" />
        <AddDoctor clinicId={clinic.id} />
      </PageTitle>
      <OverviewTiles clinicId={clinic.id} />
      <h2 className="mb-4 text-lg font-bold">Doctors</h2>
      <DoctorList clinicId={clinic.id} />
      <h2 className="mt-10 mb-4 text-lg font-bold">Revenue by month</h2>
      <RevenueList clinicId={clinic.id} />
    </>
  );
}
