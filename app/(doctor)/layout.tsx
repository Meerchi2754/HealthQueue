import DoctorNavbar from "@/component/doctor/DoctorNavbar";
import { getUserWithRole } from "@/utils/getUserWithRole";
import { privatePage } from "@/utils/seo";
import { redirect } from "next/navigation";

export const metadata = privatePage("Doctor");

export default async function DoctorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (!(await getUserWithRole("DOCTOR"))) {
    redirect("/login");
  }

  return (
    <>
      <DoctorNavbar />
      {children}
    </>
  );
}
