import { getSessionUser } from "@/utils/getUserWithRole";
import Link from "next/link";

const LINK =
  "w-fit rounded text-slate-600 underline-offset-4 hover:text-slate-900 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-700";

function LinkGroup({
  title,
  links,
}: {
  title: string;
  links: { href: string; label: string }[];
}) {
  return (
    <nav aria-label={title} className="flex flex-col gap-2.5">
      <p className="font-medium">{title}</p>
      {links.map(({ href, label }) => (
        <Link key={href} href={href} className={LINK}>
          {label}
        </Link>
      ))}
    </nav>
  );
}

/** A quiet panel of links above the name, which is cut off at the edge. */
export default async function Footer() {
  const user = await getSessionUser();

  return (
    <footer className="bg-white px-3 pb-6 text-slate-900 sm:px-6">
      <div className="mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-slate-100 pt-12 sm:rounded-[3.5rem] sm:pt-16">
        <div className="grid gap-10 px-7 sm:grid-cols-2 sm:px-14 lg:grid-cols-[1.6fr_1fr_1fr_auto]">
          <p className="max-w-xs text-xl leading-snug font-medium text-balance">
            Book a set time with a doctor, and skip the waiting room queue.
          </p>
          <LinkGroup
            title="Explore"
            links={[
              { href: "/", label: "Home" },
              { href: "/#how-it-works", label: "How it works" },
              // About is for visitors who have not logged in
              ...(user ? [] : [{ href: "/about", label: "About us" }]),
            ]}
          />
          {!user && (
            <LinkGroup
              title="Account"
              links={[
                { href: "/login", label: "Login" },
                { href: "/register", label: "Sign up" },
              ]}
            />
          )}
          {user?.role === "PATIENT" && (
            <LinkGroup
              title="Account"
              links={[
                { href: "/history", label: "History" },
                { href: "/profile", label: "Profile" },
              ]}
            />
          )}
          <div className="lg:col-start-4">
            <Link
              href="/appointment"
              className="group flex w-fit items-center gap-2.5 rounded text-xl font-medium text-blue-700 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-700"
            >
              Book an appointment
              <span className="flex size-7 items-center justify-center rounded-full bg-blue-700 text-white transition-colors group-hover:bg-blue-900">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 12 12"
                  className="size-3 fill-none stroke-current stroke-[1.75]"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M2.5 9.5l7-7M4 2.5h5.5v5.5" />
                </svg>
              </span>
            </Link>
            <p className="mt-1 text-slate-600">Online or cash at the clinic</p>
          </div>
        </div>

        {/* The name fills the width, and the panel cuts off its lower part */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1000 118"
          className="mt-14 block w-full fill-slate-900 sm:mt-20"
        >
          <text
            x="5"
            y="140"
            fontSize="165"
            fontWeight="700"
            textLength="990"
            lengthAdjust="spacingAndGlyphs"
          >
            healthqueue
          </text>
        </svg>
      </div>
      <p className="mx-auto max-w-7xl px-7 pt-6 text-sm text-slate-600 sm:px-14">
        © {new Date().getFullYear()} HealthQueue
      </p>
    </footer>
  );
}
