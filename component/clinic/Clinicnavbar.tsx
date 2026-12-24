"use client";

import NavPill, { NAV_LOGOUT } from "@/component/NavPill";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

const LINKS = [
  { href: "/home", label: "Dashboard" },
  { href: "/doctorList", label: "Doctors" },
];

export default function ClinicNavbar() {
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await fetch("/api/logout", { method: "POST" });
      toast.success("Logged out");
      router.push("/");
    } catch {
      toast.error("Could not log out. Please try again.");
    }
  };

  return (
    <NavPill brand="Clinic" homeHref="/home" links={LINKS}>
      <button type="button" onClick={handleLogout} className={NAV_LOGOUT}>
        Log out
      </button>
    </NavPill>
  );
}
