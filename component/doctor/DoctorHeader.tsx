import { initials } from "@/utils/initials";

/** The band at the top of each doctor page. */
export default function DoctorHeader({
  name,
  text,
  children,
}: {
  name: string;
  text: string;
  children?: React.ReactNode;
}) {
  return (
    <header className="bg-blue-50">
      <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[1.5fr_1fr] lg:gap-12">
        <div className="flex min-w-0 items-center gap-5">
          <span
            aria-hidden="true"
            className="flex size-16 shrink-0 items-center justify-center rounded-full bg-blue-700 text-xl font-bold text-white sm:size-20 sm:text-2xl"
          >
            {initials(name)}
          </span>
          <div className="min-w-0">
            <h1 className="text-3xl font-bold tracking-tight break-words sm:text-4xl">
              Dr. {name}
            </h1>
            <p className="mt-1 break-words text-slate-700">{text}</p>
          </div>
        </div>
        {children}
      </div>
    </header>
  );
}
