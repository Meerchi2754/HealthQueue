import AddAccount from "@/component/superadmin/AddAccount";
import { PageTitle, SuperAdminList } from "@/component/superadmin/lists";

export default function SuperAdminsPage() {
  return (
    <>
      <PageTitle title="Superadmins" detail="People who can use this area">
        <AddAccount kind="superadmin" />
      </PageTitle>
      <SuperAdminList />
    </>
  );
}
