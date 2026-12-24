"use client";

import { Box, flow, px } from "@/utils/fluidMove";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLayoutEffect, useRef, useState } from "react";

type NavLink = { href: string; label: string };

// Kept outside the component, because some pages build the bar again
const lastBox = new Map<string, Box>();

/** For the links and buttons at the end of the bar. */
export const NAV_ACTION =
  "flex h-11 cursor-pointer items-center rounded-full px-4 font-medium text-slate-700 transition-colors hover:text-blue-800 focus-visible:outline-2 focus-visible:outline-blue-700";

/** The light red bubble around "Log out". */
export const NAV_LOGOUT =
  "flex h-11 cursor-pointer items-center rounded-full bg-red-100 px-5 font-medium whitespace-nowrap text-red-800 shadow-[inset_0_2px_2px_rgb(255_255_255/0.8),0_3px_6px_rgb(185_28_28/0.15)] transition-colors hover:bg-red-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700";

/** The raised, rounded bar at the top of every portal. */
export default function NavPill({
  brand,
  homeHref,
  links,
  children,
}: {
  /** The word before "Queue" */
  brand: string;
  homeHref: string;
  links: NavLink[];
  /** Log in or log out */
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  // The longest match wins, so /doctor/account does not also mark /doctor
  const current = links
    .filter(
      ({ href }) => pathname === href || pathname.startsWith(`${href}/`),
    )
    .sort((a, b) => b.href.length - a.href.length)[0]?.href;

  // Move as soon as a tab is clicked, without waiting for the page to load
  const [clicked, setClicked] = useState({ href: "", from: "" });
  if (clicked.href && clicked.from !== pathname) {
    // Arrived. Forget the click, so the browser's Back button marks the right tab
    setClicked({ href: "", from: "" });
  }
  const active = clicked.from === pathname ? clicked.href : current;

  const navRef = useRef<HTMLElement>(null);
  const bubbleRef = useRef<HTMLSpanElement>(null);
  // Tabs move when About or Profile appears
  const tabs = links.map((link) => link.href).join(" ");

  useLayoutEffect(() => {
    const nav = navRef.current;
    const bubble = bubbleRef.current;
    if (!nav || !bubble) return;

    const place = () => {
      const tab = nav.querySelector<HTMLElement>("[data-active]");
      bubble.style.opacity = tab ? "1" : "0";
      if (!tab) {
        lastBox.delete(brand);
        return null;
      }
      const box = { left: tab.offsetLeft, width: tab.offsetWidth };
      Object.assign(bubble.style, px(box));
      lastBox.set(brand, box);
      return box;
    };

    // After a quick second click, start from where the bubble is now
    const running = bubble.getAnimations();
    const from =
      running.length > 0
        ? { left: bubble.offsetLeft, width: bubble.offsetWidth }
        : lastBox.get(brand);
    running.forEach((animation) => animation.cancel());

    const to = place();
    if (from && to) flow(bubble, from, to);

    // Keep the bubble on its tab when the window or font changes
    const observer = new ResizeObserver(place);
    observer.observe(nav);
    nav.querySelectorAll("a").forEach((tab) => observer.observe(tab));
    return () => observer.disconnect();
  }, [active, tabs, brand]);

  return (
    // The landing page starts with a blue band, so the bar sits on the same blue
    <header
      className={`px-3 pt-4 pb-5 sm:px-6 ${pathname === "/" ? "bg-blue-50" : ""}`}
    >
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-2 gap-y-2 sm:gap-x-6 rounded-[2rem] border border-white bg-[#f3f5fb] px-3 py-2.5 shadow-[0_10px_24px_-8px_rgb(71_85_135/0.35),0_2px_4px_rgb(71_85_135/0.12),inset_0_2px_2px_#fff,inset_0_-2px_3px_rgb(71_85_135/0.12)] sm:px-4 lg:rounded-full">
        <Link
          href={homeHref}
          className="flex items-center gap-2.5 rounded-full pr-2 text-xl font-bold text-slate-800 focus-visible:outline-2 focus-visible:outline-blue-700 sm:text-2xl"
        >
          <span
            aria-hidden="true"
            className="hidden size-8 shrink-0 rounded-full min-[26rem]:block bg-[radial-gradient(circle_at_70%_22%,#fff_0%,#bfe0f7_18%,#7db8ee_55%,#3f86dc_100%)] shadow-[0_2px_5px_rgb(63_134_220/0.4)] sm:size-9"
          />
          <span>
            {brand}
            <span className="text-blue-700">Queue</span>
          </span>
        </Link>

        {/* The menu moves to its own row on small screens */}
        <nav
          ref={navRef}
          aria-label="Main"
          className="relative order-last flex w-full justify-between gap-1 sm:justify-start lg:order-none lg:ml-auto lg:w-auto"
        >
          <span
            ref={bubbleRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 rounded-full bg-linear-to-b from-[#e3e7f2] to-white opacity-0 shadow-[inset_0_3px_6px_rgb(71_85_135/0.22),0_3px_6px_rgb(71_85_135/0.12)]"
          />
          {links.map(({ href, label }) => {
            const isActive = href === active;
            return (
              <Link
                key={href}
                href={href}
                aria-current={href === current ? "page" : undefined}
                data-active={isActive ? "" : undefined}
                onNavigate={() => setClicked({ href, from: pathname })}
                className={`relative flex h-11 flex-col justify-center rounded-full px-3 text-center text-sm transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-blue-700 sm:px-5 sm:text-base ${
                  isActive
                    ? "font-bold text-slate-900"
                    : "font-medium text-slate-600 hover:text-slate-900"
                }`}
              >
                {label}
                {/* Reserves the bold width, so tabs do not shift */}
                <span
                  aria-hidden="true"
                  className="invisible h-0 overflow-hidden font-bold"
                >
                  {label}
                </span>
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-1 lg:ml-0">
          {children}
        </div>
      </div>
    </header>
  );
}
