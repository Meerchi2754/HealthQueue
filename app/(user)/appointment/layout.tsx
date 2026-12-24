import { publicPage } from "@/utils/seo";

export const metadata = publicPage(
  "/appointment",
  "Book an appointment",
  "See which doctors are available over the next two weeks, with their fees and free times, and book the one that suits you.",
);

// The page itself runs in the browser, so its search details are set here
export default function AppointmentLayout({ children }: { children: React.ReactNode }) {
  return children;
}
