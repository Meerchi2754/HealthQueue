import Analytics from "@/component/Analytics";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/utils/seo";
import type { Metadata } from "next";
import { Google_Sans } from "next/font/google";
import "./globals.css";
import { Toaster } from "sonner";

const googleSans = Google_Sans({
  variable: "--font-google-sans",
  subsets: ["latin"],
  display: "swap",
  fallback: ["Arial", "sans-serif"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_NAME, template: `%s | ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  // Google gives this code when you add the site to Search Console
  verification: { google: process.env.GOOGLE_SITE_VERIFICATION },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${googleSans.variable} antialiased`}
      >
        {children}
        <Analytics />
        <Toaster
          position="top-center"
          duration={2000}
          closeButton
          richColors
          expand={true}
          style={{ fontFamily: "inherit" }}
        />
      </body>
    </html>
  );
}
