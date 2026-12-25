import Shell from "@/component/superadmin/Shell";
import { getClinicNames } from "@/services/superadmin/platform";
import { privatePage } from "@/utils/seo";
import { requireSuperAdmin } from "@/utils/superAdmin";

export const metadata = privatePage("Superadmin");

export default async function SuperAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const admin = await requireSuperAdmin();
  return (
    <Shell adminName={admin.name} clinics={await getClinicNames()}>
      {children}
    </Shell>
  );
}
