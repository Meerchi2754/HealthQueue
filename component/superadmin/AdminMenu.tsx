"use client";

import ChangePassword from "@/component/superadmin/ChangePassword";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { toast } from "sonner";

const MENU_WIDTH = 192;

const ITEM =
  "flex h-10 w-full cursor-pointer items-center rounded-lg px-3 font-medium focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-blue-700";

/**
 * The three dots at the end of a row. You can change your own password, and
 * pause or delete anyone else.
 */
export default function AdminMenu({
  admin,
}: {
  admin: {
    id: number;
    name: string;
    email: string;
    isActive: boolean;
    isYou: boolean;
  };
}) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [refreshing, startRefresh] = useTransition();
  const [changingPassword, setChangingPassword] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const { id, name, email, isActive, isYou } = admin;
  const menuId = `admin-menu-${id}`;
  const busy = saving || refreshing;

  // The menu stays put while the page moves, so close it on scroll
  useEffect(() => {
    const close = () => menuRef.current?.hidePopover();
    window.addEventListener("scroll", close, true);
    window.addEventListener("resize", close);
    return () => {
      window.removeEventListener("scroll", close, true);
      window.removeEventListener("resize", close);
    };
  }, []);

  const send = async (method: "PATCH" | "DELETE", body: object, done: string) => {
    setSaving(true);
    try {
      const res = await fetch("/api/superadmin/admins", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        const data = await res.json();
        toast.error(data.error ?? "Could not change the superadmin.");
        return;
      }
      toast.success(done);
      startRefresh(() => router.refresh());
    } catch {
      toast.error("Could not reach the server. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const togglePause = () => {
    if (
      isActive &&
      !window.confirm(
        `Pause access for ${name}? They are locked out at once, until someone resumes their access.`,
      )
    ) {
      return;
    }
    send(
      "PATCH",
      { id, isActive: !isActive },
      `${name}'s access ${isActive ? "paused" : "resumed"}`,
    );
  };

  const remove = () => {
    if (
      window.confirm(
        `Permanently delete ${name} (${email})? This cannot be undone. To stop their access for a while, pause it instead.`,
      )
    ) {
      send("DELETE", { id }, `${name} deleted`);
    }
  };

  // The table would cut the menu off, so it floats above the page instead
  const placeMenu = () => {
    const button = buttonRef.current?.getBoundingClientRect();
    const menu = menuRef.current;
    if (!button || !menu) return;
    const fitsBelow = button.bottom + 120 < window.innerHeight;
    menu.style.left = `${Math.max(8, button.right - MENU_WIDTH)}px`;
    menu.style.top = fitsBelow ? `${button.bottom + 4}px` : "auto";
    menu.style.bottom = fitsBelow
      ? "auto"
      : `${window.innerHeight - button.top + 4}px`;
  };

  const choose = (action: () => void) => () => {
    menuRef.current?.hidePopover();
    action();
  };

  return (
    <div className="flex items-center justify-end gap-3">
      {busy && (
        <span role="status" className="text-slate-600">
          Saving...
        </span>
      )}
      <button
        ref={buttonRef}
        type="button"
        disabled={busy}
        popoverTarget={menuId}
        onClick={placeMenu}
        aria-label={`Options for ${name}`}
        className="-my-1.5 flex size-8 cursor-pointer items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-slate-200 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-blue-700 disabled:cursor-wait disabled:opacity-60"
      >
        <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4 fill-current">
          <circle cx="8" cy="3" r="1.4" />
          <circle cx="8" cy="8" r="1.4" />
          <circle cx="8" cy="13" r="1.4" />
        </svg>
      </button>

      {/* The browser closes it on Escape or a click elsewhere */}
      <div
        ref={menuRef}
        id={menuId}
        popover="auto"
        style={{ width: MENU_WIDTH }}
        className="fixed inset-auto m-0 rounded-xl border border-slate-200 bg-white p-1 text-sm shadow-lg"
      >
        {isYou ? (
          <button
            type="button"
            onClick={choose(() => setChangingPassword(true))}
            className={`${ITEM} text-slate-900 hover:bg-slate-100`}
          >
            Change password
          </button>
        ) : (
          <>
            <button
              type="button"
              onClick={choose(togglePause)}
              className={`${ITEM} text-slate-900 hover:bg-slate-100`}
            >
              {isActive ? "Pause access" : "Resume access"}
            </button>
            <button
              type="button"
              onClick={choose(remove)}
              className={`${ITEM} text-red-700 hover:bg-red-50`}
            >
              Delete permanently
            </button>
          </>
        )}
      </div>

      {changingPassword && (
        <ChangePassword onClose={() => setChangingPassword(false)} />
      )}
    </div>
  );
}
