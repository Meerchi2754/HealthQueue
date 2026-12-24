import { initials } from "@/utils/initials";
import Link from "next/link";

/** A soft sky, drawn here so no image has to load. */
function SkyCover() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 320 160"
      preserveAspectRatio="xMidYMid slice"
      className="h-40 w-full rounded-[1.25rem]"
    >
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8fb1de" />
          <stop offset="1" stopColor="#c9dcf3" />
        </linearGradient>
        <filter id="cloud" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="7" />
        </filter>
      </defs>
      <rect width="320" height="160" fill="url(#sky)" />
      <g fill="#ffffff" filter="url(#cloud)">
        <ellipse cx="165" cy="98" rx="88" ry="20" opacity="0.85" />
        <circle cx="128" cy="78" r="25" opacity="0.8" />
        <circle cx="166" cy="60" r="33" opacity="0.9" />
        <circle cx="204" cy="80" r="24" opacity="0.8" />
        <ellipse cx="290" cy="128" rx="46" ry="11" opacity="0.6" />
        <ellipse cx="38" cy="36" rx="34" ry="8" opacity="0.5" />
      </g>
    </svg>
  );
}

/** Shown at the top right of the cover. */
export const COVER_PILL =
  "flex h-11 items-center gap-2 rounded-full bg-white px-5 font-medium shadow-md";

export default function ProfileCard({
  name,
  lines,
  cover,
  stats,
  appointmentsHref,
}: {
  name: string;
  /** Short facts under the name, such as the email */
  lines: string[];
  /** A button or label on the cover, styled with COVER_PILL */
  cover: React.ReactNode;
  stats: { label: string; value: number }[];
  appointmentsHref: string;
}) {
  return (
    <section className="w-full overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl shadow-slate-900/5">
      <div className="relative p-2">
        <SkyCover />
        <div className="absolute top-4 right-4">{cover}</div>
      </div>

      <div className="px-7 pb-7">
        {/* The avatar overlaps the cover */}
        <span
          aria-hidden="true"
          className="relative -mt-16 flex size-28 items-center justify-center rounded-full border-4 border-white bg-blue-700 text-4xl font-bold text-white"
        >
          {initials(name.replace(/^Dr\. /, ""))}
        </span>
        <h1 className="mt-4 mb-1 text-2xl font-bold tracking-tight break-words">
          {name}
        </h1>
        {lines.map((line) => (
          <p key={line} className="break-words text-slate-600">
            {line}
          </p>
        ))}
      </div>

      <dl className="grid grid-cols-3 divide-x divide-slate-200 border-t border-slate-200">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="flex flex-col-reverse px-2 py-5 text-center"
          >
            <dt className="text-sm text-slate-600">{stat.label}</dt>
            <dd className="text-xl font-bold tabular-nums">{stat.value}</dd>
          </div>
        ))}
      </dl>

      <Link
        href={appointmentsHref}
        className="flex h-14 items-center justify-center border-t border-slate-200 bg-slate-50 font-medium transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-blue-700"
      >
        View my appointments
      </Link>
    </section>
  );
}
