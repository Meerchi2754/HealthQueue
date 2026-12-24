import ClinicNavbar from "@/component/clinic/Clinicnavbar";
import { getClinicUser } from "@/utils/getClinicUser";
import { privatePage } from "@/utils/seo";
import { redirect } from "next/navigation";

export const metadata = privatePage("Clinic");

export default async function ClinicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (!(await getClinicUser())) {
    redirect("/login");
  }

  return (
    <>
      <ClinicNavbar />
      {children}
    </>
  );
}
    