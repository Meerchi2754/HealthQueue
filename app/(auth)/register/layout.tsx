import { publicPage } from "@/utils/seo";

export const metadata = publicPage(
  "/register",
  "Sign up",
  "Create a free patient account to book doctor appointments and keep track of them in one place.",
);

// The page itself runs in the browser, so its search details are set here
export default function RegisterLayout({ children }: { children: React.ReactNode }) {
  return children;
}
