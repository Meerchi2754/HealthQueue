import {
  Bone,
  FieldBones,
  Lines,
  RowBones,
  Skeleton,
  times,
} from "@/component/skeletons/parts";

export function WelcomeSkeleton() {
  return (
    <Skeleton className="mx-auto max-w-6xl px-4 pt-8 pb-16 sm:px-6 md:pt-20">
      <div className="rounded-3xl bg-blue-100 px-6 py-10 sm:px-12 md:py-14">
        <Bone className="h-12 w-72 bg-blue-200" />
        <Bone className="mt-5 h-5 w-60 bg-blue-200" />
        <div className="mt-6 max-w-lg rounded-2xl bg-white p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <Bone className="h-7 w-32" />
              <Bone className="mt-2 h-5 w-28" />
            </div>
            <Bone className="h-7 w-28 rounded-full" />
          </div>
          <Lines className="mt-5 border-t border-slate-200 pt-4" />
        </div>
        <div className="mt-8 flex flex-wrap gap-3">
          <Bone className="h-12 w-52 rounded-xl bg-blue-200" />
          <Bone className="h-12 w-52 rounded-xl bg-blue-200" />
        </div>
      </div>
      <Bone className="mt-12 mb-4 h-6 w-56" />
      <RowBones count={3} avatar />
    </Skeleton>
  );
}

/** The doctors, the calendar and the times. Also shown while those load. */
export function SlotPickerSkeleton() {
  return (
    <Skeleton label="Loading the doctors and times">
      <Bone className="mb-5 h-11 w-full rounded-xl sm:max-w-sm" />
      <div className="mb-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {times(3).map((i) => (
          <div
            key={i}
            className={`flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 ${i > 1 ? "max-lg:hidden" : ""}`}
          >
            <Bone className="size-12 shrink-0 rounded-full" />
            <Lines />
          </div>
        ))}
      </div>
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="grid md:grid-cols-2 md:divide-x md:divide-slate-200">
          <div className="px-3 py-6 sm:p-8">
            <Bone className="ml-3 h-6 w-40" />
            <div className="mt-8 grid grid-cols-7 gap-y-1">
              {times(42).map((i) => (
                <div
                  key={i}
                  className="mx-auto flex size-10 items-center justify-center sm:size-11"
                >
                  <Bone className="size-7 rounded-full" />
                </div>
              ))}
            </div>
          </div>
          <div className="border-t border-slate-200 p-6 sm:p-8 md:border-t-0">
            <Bone className="h-6 w-64" />
            <Bone className="mt-3 h-4 w-40" />
            <div className="mt-9 grid grid-cols-3 gap-2.5">
              {times(9).map((i) => (
                <Bone key={i} className="h-12 w-full rounded-full" />
              ))}
            </div>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 px-6 py-5 sm:px-8">
          <Lines />
          <Bone className="h-12 w-full rounded-xl sm:w-32" />
        </div>
      </div>
    </Skeleton>
  );
}

export function AppointmentSkeleton() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <Bone className="h-9 w-72" />
      <Bone className="mt-3 mb-8 h-5 w-96" />
      <SlotPickerSkeleton />
    </div>
  );
}

export function BookingSkeleton() {
  return (
    <Skeleton className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <Bone className="h-4 w-36" />
      <Bone className="mt-4 mb-8 h-9 w-80" />
      <div className="grid items-start gap-8 md:grid-cols-[1fr_1.3fr]">
        <div className="rounded-2xl bg-blue-50 p-6">
          <Bone className="h-6 w-40 bg-blue-200" />
          <Bone className="mt-2 h-4 w-28 bg-blue-200" />
          <div className="mt-6 divide-y divide-blue-200 border-t border-blue-200">
            {times(3).map((i) => (
              <div key={i} className="flex justify-between gap-4 py-4">
                <Bone className="h-4 w-20 bg-blue-200" />
                <Bone className="h-4 w-28 bg-blue-200" />
              </div>
            ))}
          </div>
        </div>
        <div>
          <FieldBones count={2} />
          <Bone className="mt-7 h-18 w-full rounded-xl" />
          <Bone className="mt-2 h-18 w-full rounded-xl" />
          <Bone className="mt-6 h-12 w-full rounded-xl bg-blue-200" />
        </div>
      </div>
    </Skeleton>
  );
}

export function HistorySkeleton() {
  return (
    <Skeleton className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <Bone className="h-9 w-64" />
        <Bone className="h-11 w-48 rounded-xl bg-blue-200" />
      </div>
      <Bone className="mb-4 h-6 w-28" />
      <RowBones count={2} />
      <Bone className="mt-10 mb-4 h-6 w-44" />
      <RowBones count={3} />
    </Skeleton>
  );
}

/** The patient's profile and the doctor's account share this shape. */
export function ProfileSkeleton({
  tabs,
  fields,
}: {
  tabs: number;
  fields: number;
}) {
  return (
    <Skeleton className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="grid items-start gap-10 lg:grid-cols-[22rem_minmax(0,1fr)] lg:gap-14">
        <div className="mx-auto w-full max-w-md overflow-hidden rounded-3xl border border-slate-200 bg-white">
          <div className="p-2">
            <Bone className="h-40 w-full rounded-[1.25rem] bg-blue-100" />
          </div>
          <div className="px-7 pb-7">
            <Bone className="relative -mt-16 size-28 rounded-full border-4 border-white" />
            <Bone className="mt-5 h-7 w-44" />
            <Bone className="mt-3 h-4 w-52" />
            <Bone className="mt-2 h-4 w-36" />
          </div>
          <div className="grid grid-cols-3 divide-x divide-slate-200 border-t border-slate-200">
            {times(3).map((i) => (
              <div key={i} className="flex flex-col items-center gap-2 py-5">
                <Bone className="h-6 w-8" />
                <Bone className="h-3.5 w-16" />
              </div>
            ))}
          </div>
          <div className="flex h-14 items-center justify-center border-t border-slate-200 bg-slate-50">
            <Bone className="h-4 w-44" />
          </div>
        </div>
        <div className="min-w-0">
          <Bone
            className={`h-13 w-full rounded-2xl ${tabs > 2 ? "max-w-xl" : "max-w-sm"}`}
          />
          <Bone className="mt-8 h-6 w-36" />
          <Bone className="mt-3 mb-6 h-4 w-full" />
          <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
            <FieldBones count={fields} />
            <Bone className="mt-6 h-12 w-36 rounded-xl bg-blue-200" />
          </div>
        </div>
      </div>
    </Skeleton>
  );
}
