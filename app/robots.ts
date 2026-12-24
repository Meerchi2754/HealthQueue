import { SITE_URL } from "@/utils/seo";
import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Pages behind a login. A $ matches that exact address only
      disallow: [
        "/api/",
        "/appointment/booking",
        "/history",
        "/profile",
        "/user$",
        "/home$",
        "/doctorList",
        "/doctor$",
        "/doctor/",
      ],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
