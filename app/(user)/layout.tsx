import { Navbar } from "@/component/navbar";
import { getSessionUser } from "@/utils/getUserWithRole";

export default async function UserLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getSessionUser();
  return (
    <>
      <Navbar initialRole={user?.role ?? null} />
      {children}
    </>
  );
}
