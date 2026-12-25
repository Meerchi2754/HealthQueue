/** One grey shape. Give it a size with className. */
export function Bone({ className = "" }: { className?: string }) {
  // Two classes for the same thing would clash, so a default is only added
  // when className has none of its own
  const corners = className.includes("rounded-") ? "" : "rounded-md";
  const color = /\bbg-/.test(className) ? "" : "bg-slate-200";
  return (
    <div
      className={`max-w-full animate-pulse motion-reduce:animate-none ${corners} ${color} ${className}`}
    />
  );
}

/** Wraps a skeleton. Screen readers hear one word in place of the shapes. */
export function Skeleton({
  label = "Loading",
  className = "",
  children,
}: {
  label?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div role="status" className={className}>
      <span className="sr-only">{label}</span>
      <div aria-hidden="true">{children}</div>
    </div>
  );
}

export const times = (count: number) =>
  Array.from({ length: count }, (_, index) => index);

/** Two lines of text, such as a name with an email under it. */
export function Lines({ className = "" }: { className?: string }) {
  return (
    <div className={`flex flex-col gap-2 ${className}`}>
      <Bone className="h-4 w-32" />
      <Bone className="h-3 w-24" />
    </div>
  );
}

export function FieldBones({ count }: { count: number }) {
  return (
    <div className="flex flex-col gap-5">
      {times(count).map((i) => (
        <div key={i} className="flex flex-col gap-2">
          <Bone className="h-3.5 w-24" />
          <Bone className="h-12 w-full rounded-xl" />
        </div>
      ))}
    </div>
  );
}

/** Number tiles in one box. The 1px gaps show as divider lines. */
export function TileBones({
  count,
  className,
}: {
  count: number;
  /** The grid's columns */
  className: string;
}) {
  return (
    <div
      className={`mb-10 grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-slate-200 bg-slate-200 ${className}`}
    >
      {times(count).map((i) => (
        <div key={i} className="bg-white px-6 py-5">
          <Bone className="h-3.5 w-20" />
          <Bone className="mt-3 h-8 w-28" />
          <Bone className="mt-3 h-3.5 w-36" />
        </div>
      ))}
    </div>
  );
}

/** Rows in a box, for lists that have no column headings. */
export function RowBones({
  count,
  avatar = false,
}: {
  count: number;
  avatar?: boolean;
}) {
  return (
    <div className="divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white">
      {times(count).map((i) => (
        <div key={i} className="flex items-center gap-4 px-6 py-5">
          {avatar && <Bone className="size-12 shrink-0 rounded-full" />}
          <Lines className="min-w-0 flex-1" />
          <Lines className="flex-1 max-sm:hidden" />
          <Bone className="h-7 w-24 shrink-0 rounded-full" />
        </div>
      ))}
    </div>
  );
}

/** The clinic's lists: columns on large screens, stacked on small ones. */
export function ClinicListBones({ columns }: { columns: number }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <div className="hidden gap-6 border-b border-slate-200 bg-slate-50 px-6 py-3.5 lg:flex">
        {times(columns).map((i) => (
          <div key={i} className="flex-1">
            <Bone className="h-3.5 w-16" />
          </div>
        ))}
      </div>
      <div className="divide-y divide-slate-200">
        {times(5).map((row) => (
          <div
            key={row}
            className="flex flex-col gap-4 px-6 py-5 lg:flex-row lg:items-center lg:gap-6"
          >
            {times(columns).map((i) => (
              <Lines
                key={i}
                className={`flex-1 ${i > 2 ? "max-lg:hidden" : ""}`}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
