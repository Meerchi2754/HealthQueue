import AddDoctor from "@/component/superadmin/AddDoctor";
import { DoctorList, PageTitle } from "@/component/superadmin/lists";
import { ClinicParams, readClinic } from "@/utils/readClinic";

export default async function ClinicDoctorsPage({
  params,
}: {
  params: ClinicParams;
}) {
  const clinic = await readClinic(params);
  return (
    <>
      <PageTitle title="Doctors" detail={clinic.name}>
        <AddDoctor clinicId={clinic.id} />
      </PageTitle>
      <DoctorList clinicId={clinic.id} />
    </>
  );
}
