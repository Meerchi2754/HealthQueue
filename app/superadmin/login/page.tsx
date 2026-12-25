import LoginForm from "@/component/superadmin/LoginForm";
import { privatePage } from "@/utils/seo";
import { getSuperAdmin } from "@/utils/superAdmin";
import { redirect } from "next/navigation";

export const metadata = privatePage("Superadmin login");

export default async function SuperAdminLoginPage() {
  if (await getSuperAdmin()) redirect("/superadmin");

  return (
    <main className="flex min-h-dvh items-center justify-center bg-[#e9ebef] px-4 py-10 text-slate-900">
      <div className="w-full max-w-sm rounded-2xl bg-white p-8 shadow-sm">
        <p className="font-bold">
          Health<span className="text-blue-700">Queue</span>
        </p>
        <h1 className="mt-6 mb-6 text-3xl font-bold tracking-tight">
          Superadmin login
        </h1>
        <LoginForm />
      </div>
    </main>
  );
}
