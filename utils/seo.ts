import type { Metadata } from "next";

export const SITE_NAME = "Health Queue";
export const SITE_DESCRIPTION =
  "Book a doctor's appointment online at a set time, pay online or at the clinic, and skip the waiting room queue.";

const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;

/** The public address, without a slash at the end. Set SITE_URL when going live. */
export const SITE_URL = (
  process.env.SITE_URL ||
  (vercelHost ? `https://${vercelHost}` : "http://localhost:3000")
).replace(/\/+$/, "");

/** Details for a page that search engines should list. */
export function publicPage(
  path: string,
  title: string,
  description: string,
): Metadata {
  return {
    title,
    description,
    // The same page can be opened with extra text in its address
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      locale: "en_IN",
      title,
      description,
      url: path,
      images: [{ url: "/share.png", width: 1200, height: 630, alt: SITE_NAME }],
    },
    twitter: { card: "summary_large_image" },
  };
}

/** Details for a page behind a login, which search engines should not list. */
export function privatePage(title: string): Metadata {
  return {
    title,
    robots: { index: false, follow: false },
    alternates: {},
  };
}

/** Facts about the site in the form search engines read. */
export function jsonLd(data: object) {
  return {
    type: "application/ld+json",
    // Keeps text such as "</script>" from ending the tag early
    dangerouslySetInnerHTML: {
      __html: JSON.stringify(data).replace(/</g, "\\u003c"),
    },
  };
}
