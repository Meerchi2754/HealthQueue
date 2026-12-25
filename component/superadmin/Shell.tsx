"use client";

import Dropdown from "@/component/Dropdown";
import ChangePassword from "@/component/superadmin/ChangePassword";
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
  { href: "/superadmin/admins", label: "Superadmins", icon: "shield" },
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
  const [leaving, setLeaving] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);

  // The clinic's own menu only shows while one of its pages is open
  const [, , area, openedId, section] = pathname.split("/");
  const clinic =
    area === "clinics"
      ? clinics.find(({ id }) => String(id) === openedId)
      : undefined;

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
    // Stays on the same kind of page, such as Doctors
    router.push(`/superadmin/clinics/${id}${section ? `/${section}` : ""}`);
  };

  const handleLogout = async () => {
    setLeaving(true);
    try {
      const res = await fetch("/api/superadmin/logout", { method: "POST" });
      if (!res.ok) throw new Error("Request failed");
      // A full load, so no page stays in the browser's memory
      window.location.assign("/superadmin/login");
    } catch {
      setLeaving(false);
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

          {clinic && (
            <section>
              <h2 className={styles.heading}>Clinic</h2>
              <div className={styles.selector}>
                <Icon name="clinic" />
                <Dropdown
                  label="Clinic"
                  options={clinics.map(({ id, name }) => ({
                    value: String(id),
                    label: name,
                  }))}
                  value={openedId}
                  onChange={chooseClinic}
                  searchLabel={
                    clinics.length > 8 ? "Search clinics" : undefined
                  }
                  buttonClassName={styles.selectorButton}
                />
                <Icon name="upDown" />
              </div>
              <ul>{clinicLinks(openedId).map(renderLink)}</ul>
            </section>
          )}
        </nav>

        <div className={styles.footer}>
          <p className={styles.heading}>
            <span className={styles.label}>{adminName}</span>
          </p>
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              setChangingPassword(true);
            }}
            className={styles.row}
          >
            <Icon name="key" />
            <span className={styles.label}>Change password</span>
          </button>
          <button
            type="button"
            disabled={leaving}
            onClick={handleLogout}
            className={styles.row}
          >
            <Icon name="logout" />
            <span className={styles.label}>
              {leaving ? "Logging out..." : "Log out"}
            </span>
          </button>
        </div>
      </aside>

      {/* Outside the sidebar, which is hidden on small screens once closed */}
      {changingPassword && (
        <ChangePassword onClose={() => setChangingPassword(false)} />
      )}

      <main className={styles.content}>
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>
    </div>
  );
}
