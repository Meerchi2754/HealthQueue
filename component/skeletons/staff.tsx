import {
  Bone,
  ClinicListBones,
  Lines,
  Skeleton,
  TileBones,
  times,
} from "@/component/skeletons/parts";

export function DoctorDaySkeleton() {
  return (
    <Skeleton>
      <div className="bg-blue-50">
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[1.5fr_1fr] lg:gap-12">
          <div className="flex items-center gap-5">
            <Bone className="size-16 shrink-0 rounded-full bg-blue-200 sm:size-20" />
            <div className="min-w-0">
              <Bone className="h-9 w-60 bg-blue-200" />
              <Bone className="mt-3 h-4 w-52 bg-blue-200" />
            </div>
          </div>
          <div className="flex items-center justify-between gap-6 rounded-2xl border border-slate-200 bg-white px-6 py-5">
            <Lines />
            <Bone className="h-6 w-11 rounded-full" />
          </div>
        </div>
      </div>
      <div className="mx-auto grid max-w-6xl items-start gap-12 px-4 py-10 sm:px-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="lg:order-2">
          <div className="rounded-2xl bg-blue-100 p-6">
            <Bone className="h-4 w-24 bg-blue-200" />
            <Bone className="mt-4 h-7 w-44 bg-blue-200" />
            <Bone className="mt-6 h-5 w-52 bg-blue-200" />
          </div>
          <Bone className="mt-10 mb-4 h-6 w-32" />
          <div className="divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white">
            {times(3).map((i) => (
              <div key={i} className="flex justify-between gap-4 px-5 py-5">
                <Bone className="h-4 w-28" />
                <Bone className="h-4 w-16" />
              </div>
            ))}
          </div>
        </div>
        <div className="lg:order-1">
          <Bone className="mb-5 h-6 w-20" />
          <div className="divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white">
            {times(7).map((i) => (
              <div
                key={i}
                className="grid grid-cols-[5.5rem_minmax(0,1fr)] items-center"
              >
                <div className="flex h-full items-center justify-end border-r border-slate-200 px-4">
                  <Bone className="h-4 w-12" />
                </div>
                <Lines className="px-5 py-4" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </Skeleton>
  );
}

/** Everything under the title of the clinic's dashboard. */
export function ClinicDashboardBody() {
  return (
    <Skeleton label="Loading the appointments">
      <TileBones count={4} className="sm:grid-cols-2 lg:grid-cols-4" />
      <Bone className="mb-5 h-6 w-36" />
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Bone className="h-11 w-96 rounded-xl" />
        <Bone className="h-11 w-full rounded-xl sm:max-w-xs" />
      </div>
      <ClinicListBones columns={5} />
    </Skeleton>
  );
}

/** Everything under the title of the clinic's doctor list. */
export function ClinicDoctorsBody() {
  return (
    <Skeleton label="Loading the doctors">
      <Bone className="mb-4 h-11 w-full max-w-sm rounded-xl" />
      <ClinicListBones columns={5} />
    </Skeleton>
  );
}

export function ClinicPageSkeleton({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <Bone className="mb-7 h-9 w-48" />
      {children}
    </div>
  );
}
