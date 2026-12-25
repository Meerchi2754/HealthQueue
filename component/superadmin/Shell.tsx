"use client";

import Dropdown from "@/component/Dropdown";
import Icon, { IconName } from "@/component/superadmin/icons";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import styles from "./panel.module.css";

type NavLink = { href: string; label: string; icon: IconName };

const PLATFORM: NavLink[] = [
  { href: "/superadmin", label: "Overview", icon: "home" },
  { href: "/superadmin/clinics", label: "Clinics", icon: "clinic" },
  { href: "/superadmin/doctors", label: "Doctors", icon: "doctor" },
  { href: "/superadmin/patients", label: "Patients", icon: "patients" },
  { href: "/superadmin/appointments", label: "Appointments", icon: "calendar" },
  { href: "/superadmin/revenue", label: "Revenue", icon: "chart" },
];

const clinicLinks = (id: string): NavLink[] => {
  const base = `/superadmin/clinics/${id}`;
  return [
    { href: base, label: "Overview", icon: "grid" },
    { href: `${base}/doctors`, label: "Doctors", icon: "doctor" },
    { href: `${base}/patients`, label: "Patients", icon: "patients" },
    { href: `${base}/appointments`, label: "Appointments", icon: "calendar" },
  ];
};

/** The sidebar and the page next to it. On small screens the sidebar slides in. */
export default function Shell({
  adminName,
  clinics,
  children,
}: {
  adminName: string;
  clinics: { id: number; name: string }[];
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  // Remembers the last clinic, so its links stay while you look at other pages
  const [, , , openedId, section] = pathname.split("/");
  const [lastId, setLastId] = useState(openedId);
  if (openedId && openedId !== lastId) setLastId(openedId);
  const clinicId = clinics.some((clinic) => String(clinic.id) === lastId)
    ? lastId
    : String(clinics[0]?.id ?? "");

  useEffect(() => {
    if (!open) return;
    const closeOnEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [open]);

  const chooseClinic = (id: string) => {
    setOpen(false);
    router.push(
      `/superadmin/clinics/${id}${openedId && section ? `/${section}` : ""}`,
    );
  };

  const handleLogout = async () => {
    try {
      const res = await fetch("/api/superadmin/logout", { method: "POST" });
      if (!res.ok) throw new Error("Request failed");
      // A full load, so no page stays in the browser's memory
      window.location.assign("/superadmin/login");
    } catch {
      toast.error("Could not log out. Please try again.");
    }
  };

  const renderLink = ({ href, label, icon }: NavLink) => {
    const isActive = pathname === href;
    return (
      <li key={href}>
        <Link
          href={href}
          aria-current={isActive ? "page" : undefined}
          data-active={isActive ? "" : undefined}
          onClick={() => setOpen(false)}
          className={styles.row}
        >
          <Icon name={icon} />
          <span className={styles.label}>{label}</span>
        </Link>
      </li>
    );
  };

  return (
    <div className={styles.shell}>
      <div className={styles.topbar}>
        <button
          type="button"
          aria-label="Open menu"
          aria-expanded={open}
          aria-controls="superadmin-sidebar"
          onClick={() => setOpen(true)}
          className={styles.menuButton}
        >
          <Icon name="menu" />
        </button>
        Superadmin
      </div>
      {open && (
        <div
          aria-hidden="true"
          className={styles.overlay}
          onClick={() => setOpen(false)}
        />
      )}

      <aside
        id="superadmin-sidebar"
        data-open={open ? "" : undefined}
        className={styles.sidebar}
      >
        <div className={styles.header}>
          <Link href="/superadmin" className={`${styles.row} font-bold`}>
            <span className="text-base text-slate-900">
              Health<span className="text-blue-700">Queue</span>
            </span>
          </Link>
        </div>

        <nav aria-label="Superadmin" className={styles.scroll}>
          <section>
            <h2 className={styles.heading}>Platform</h2>
            <ul>{PLATFORM.map(renderLink)}</ul>
          </section>

          <section>
            <h2 className={styles.heading}>Clinic</h2>
            {clinicId ? (
              <>
                <div className={styles.selector}>
                  <Icon name="clinic" />
                  <Dropdown
                    label="Clinic"
                    options={clinics.map((clinic) => ({
                      value: String(clinic.id),
                      label: clinic.name,
                    }))}
                    value={clinicId}
                    onChange={chooseClinic}
                    searchLabel={
                      clinics.length > 8 ? "Search clinics" : undefined
                    }
                    buttonClassName={styles.selectorButton}
                  />
                  <Icon name="upDown" />
                </div>
                <ul>{clinicLinks(clinicId).map(renderLink)}</ul>
              </>
            ) : (
              <p className={styles.row}>No clinics yet</p>
            )}
          </section>
        </nav>

        <div className={styles.footer}>
          <p className={styles.heading}>
            <span className={styles.label}>{adminName}</span>
          </p>
          <button type="button" onClick={handleLogout} className={styles.row}>
            <Icon name="logout" />
            <span className={styles.label}>Log out</span>
          </button>
        </div>
      </aside>

      <main className={styles.content}>
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>
    </div>
  );
}
