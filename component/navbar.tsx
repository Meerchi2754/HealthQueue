"use client";

import NavPill, { NAV_ACTION, NAV_LOGOUT } from "@/component/NavPill";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";

export function Navbar({
  initialRole,
}: {
  /** The logged-in user's role, or null for visitors */
  initialRole: string | null;
}) {
  const router = useRouter();
  const [role, setRole] = useState(initialRole);
  const isPatient = role === "PATIENT";
  // Patients have their own welcome page
  const homePath = isPatient ? "/user" : "/";

  // The page may have been kept from before a login or logout, so check again
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const res = await fetch("/api/me");
        const data = await res.json();
        setRole(data.role);
      } catch (error) {
        console.error("Could not check the login:", error);
      }
    };

    checkAuth();
  }, []);

  const handleLogout = async () => {
    try {
      await fetch("/api/logout", { method: "POST" });
      setRole(null);
      toast.success("Logged out");
      router.push("/");
    } catch {
      toast.error("Could not log out. Please try again.");
    }
  };

  const links = [
    { href: homePath, label: "Home" },
    { href: "/appointment", label: "Appointment" },
    // About is for visitors who have not logged in
    ...(role === null
      ? [{ href: "/about", label: "About" }]
      : [{ href: "/history", label: "History" }]),
    ...(isPatient ? [{ href: "/profile", label: "Profile" }] : []),
  ];

  return (
    <NavPill brand="Health" homeHref={homePath} links={links}>
      {role !== null ? (
        <button type="button" onClick={handleLogout} className={NAV_LOGOUT}>
          Log out
        </button>
      ) : (
        <>
          <Link href="/login" className={NAV_ACTION}>
            Login
          </Link>
          <Link
            href="/register"
            className="flex h-11 items-center rounded-full bg-blue-700 px-4 font-medium whitespace-nowrap text-white transition-colors hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 sm:px-5"
          >
            Sign up
          </Link>
        </>
      )}
    </NavPill>
  );
}
