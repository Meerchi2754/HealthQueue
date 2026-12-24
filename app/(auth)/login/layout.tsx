import { publicPage } from "@/utils/seo";

export const metadata = publicPage(
  "/login",
  "Login",
  "Log in to book a doctor's appointment or manage the ones you have.",
);

// The page itself runs in the browser, so its search details are set here
export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return children;
}
