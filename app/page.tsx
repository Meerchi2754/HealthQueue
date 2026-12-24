import Landing from "@/component/landing";
import { Navbar } from "@/component/navbar";
import { getSessionUser } from "@/utils/getUserWithRole";
import {
  jsonLd,
  publicPage,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_URL,
} from "@/utils/seo";

const TITLE = "Book doctor appointments online | Health Queue";

export const metadata = {
  ...publicPage("/", TITLE, SITE_DESCRIPTION),
  // Already includes the site's name
  title: { absolute: TITLE },
};

const WEBSITE = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: SITE_NAME,
      alternateName: "HealthQueue",
      url: SITE_URL,
      description: SITE_DESCRIPTION,
      publisher: { "@id": `${SITE_URL}/#organization` },
    },
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: SITE_NAME,
      url: SITE_URL,
      image: `${SITE_URL}/share.png`,
    },
  ],
};

export default async function LandingPage() {
  const user = await getSessionUser();
  return (
    <>
      <script {...jsonLd(WEBSITE)} />
      <Navbar initialRole={user?.role ?? null} />
      <Landing />
    </>
  );
}
