import { Bone, FieldBones, Skeleton, times } from "@/component/skeletons/parts";

/** The rounded bar at the top, while the login is being checked. */
export function NavbarSkeleton() {
  return (
    <Skeleton className="px-3 pt-4 pb-5 sm:px-6">
      <div className="mx-auto flex max-w-6xl items-center gap-6 rounded-full border border-slate-200 bg-[#f3f5fb] px-4 py-2.5">
        <Bone className="size-9 shrink-0 rounded-full" />
        <Bone className="h-6 w-32" />
        <div className="ml-auto flex items-center gap-6">
          <Bone className="h-4 w-20 max-md:hidden" />
          <Bone className="h-4 w-20 max-md:hidden" />
          <Bone className="h-11 w-24 rounded-full" />
        </div>
      </div>
    </Skeleton>
  );
}

/** The first thing shown on a page whose layout is still loading. */
export function AppSkeleton() {
  return (
    <>
      <NavbarSkeleton />
      <Skeleton className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <Bone className="h-9 w-64" />
        <Bone className="mt-3 h-5 w-80" />
        <Bone className="mt-8 h-72 w-full rounded-2xl" />
      </Skeleton>
    </>
  );
}

export function HomeSkeleton() {
  return (
    <div className="bg-blue-50">
      <NavbarSkeleton />
      <Skeleton className="mx-auto max-w-6xl px-4 pt-12 pb-10 sm:px-6">
        <div className="grid items-center gap-10 md:grid-cols-[1.15fr_1fr]">
          <div>
            <Bone className="h-12 w-full max-w-lg lg:h-16" />
            <Bone className="mt-3 h-12 w-4/5 max-w-md lg:h-16" />
            <Bone className="mt-7 h-5 w-full max-w-md" />
            <Bone className="mt-2.5 h-5 w-3/4 max-w-sm" />
            <div className="mt-8 flex flex-wrap gap-3">
              <Bone className="h-12 w-52 rounded-xl" />
              <Bone className="h-12 w-36 rounded-xl" />
            </div>
          </div>
          <Bone className="mx-auto aspect-square w-4/5 rounded-full bg-blue-200" />
        </div>
      </Skeleton>
    </div>
  );
}

export function AboutSkeleton() {
  return (
    <Skeleton className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="grid items-center gap-8 md:grid-cols-2 md:gap-12">
        <div>
          <Bone className="h-12 w-full max-w-md" />
          <Bone className="mt-6 h-5 w-full" />
          <Bone className="mt-2.5 h-5 w-full" />
          <Bone className="mt-2.5 h-5 w-2/3" />
          <Bone className="mt-8 h-12 w-52 rounded-xl" />
        </div>
        <Bone className="aspect-[3/2] w-full rounded-3xl bg-blue-100" />
      </div>
      <div className="grid gap-10 py-16 md:grid-cols-2 md:gap-12">
        {times(2).map((i) => (
          <div key={i}>
            <Bone className="h-7 w-40" />
            <div className="mt-4 divide-y divide-slate-200 border-y border-slate-200">
              {times(4).map((row) => (
                <div key={row} className="py-4">
                  <Bone className="h-4 w-4/5" />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </Skeleton>
  );
}

/** Login and sign up. */
export function AuthSkeleton({ fields }: { fields: number }) {
  return (
    <Skeleton className="w-full">
      <Bone className="h-10 w-56" />
      <Bone className="mt-3 mb-8 h-5 w-72" />
      <FieldBones count={fields} />
      <Bone className="mt-6 h-12 w-full rounded-xl bg-blue-200" />
      <Bone className="mx-auto mt-5 h-5 w-52" />
    </Skeleton>
  );
}
