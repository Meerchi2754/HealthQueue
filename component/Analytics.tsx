"use client";

import { usePathname } from "next/navigation";
import Script from "next/script";
import { useEffect } from "react";

// The Google Analytics stream inside the Google tag GTM-WZ2N33XG. Both ids load
// the same tag. This is not a secret: every visitor's browser receives it
const ID = "G-6TYEQCNGR1";
// Your own test visits should not be counted
const ENABLED = process.env.NODE_ENV === "production";

// Clinic and doctor pages are for staff, so they are not counted
const STAFF_PAGES = /^\/(home|doctorList|doctor)(\/|$)/;
// Shows which advert or link brought the visitor
const CAMPAIGN = /^(utm_\w+|gclid|gbraid|wbraid)$/;

type TrackingWindow = Window & { dataLayer?: unknown[] } & Record<
    `ga-disable-${string}`,
    boolean
  >;

// Google reads the "arguments" object itself, so an array does not work here
// eslint-disable-next-line @typescript-eslint/no-unused-vars
function gtag(..._args: unknown[]) {
  const page = window as unknown as TrackingWindow;
  page.dataLayer ??= [];
  // eslint-disable-next-line prefer-rest-params
  page.dataLayer.push(arguments);
}

/** Leaves out details such as the doctor and time in a booking link. */
function cleanUrl(address: string) {
  if (!address) return "";
  const url = new URL(address);
  for (const key of [...url.searchParams.keys()]) {
    if (!CAMPAIGN.test(key)) url.searchParams.delete(key);
  }
  url.hash = "";
  return url.href;
}

let started = false;
let previousPage = "";

/** Google Analytics. Runs on the built site only, not with npm run dev. */
export default function Analytics() {
  const pathname = usePathname();

  useEffect(() => {
    if (!ENABLED) return;
    const page = window as unknown as TrackingWindow;
    const isStaffPage = STAFF_PAGES.test(pathname);
    page[`ga-disable-${ID}`] = isStaffPage;
    if (isStaffPage) return;

    const location = cleanUrl(window.location.href);
    gtag("set", {
      page_location: location,
      page_referrer: previousPage || cleanUrl(document.referrer),
    });
    if (!started) {
      started = true;
      gtag("js", new Date());
      gtag("config", ID, { send_page_view: false });
    }

    // The new page's title is set a moment after its address
    const timer = setTimeout(() => {
      gtag("event", "page_view", { page_title: document.title });
      previousPage = location;
    }, 300);
    return () => clearTimeout(timer);
  }, [pathname]);

  if (!ENABLED) return null;
  return (
    <Script
      src={`https://www.googletagmanager.com/gtag/js?id=${ID}`}
      strategy="afterInteractive"
    />
  );
}
