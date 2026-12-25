import {
  Bone,
  FieldBones,
  Lines,
  Skeleton,
  TileBones,
  times,
} from "@/component/skeletons/parts";
import styles from "@/component/superadmin/panel.module.css";

export function OverviewTilesSkeleton({ count }: { count: number }) {
  return (
    <Skeleton label="Loading the totals">
      <TileBones count={count} className="sm:grid-cols-2 xl:grid-cols-3" />
    </Skeleton>
  );
}

export function TableSkeleton({
  columns,
  rows = 5,
}: {
  columns: number;
  rows?: number;
}) {
  return (
    <Skeleton label="Loading the list">
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="flex gap-6 border-b border-slate-200 bg-slate-50 px-5 py-3.5">
          {times(columns).map((i) => (
            <div key={i} className={`flex-1 ${i > 2 ? "max-lg:hidden" : ""}`}>
              <Bone className="h-3.5 w-16" />
            </div>
          ))}
        </div>
        <div className="divide-y divide-slate-200">
          {times(rows).map((row) => (
            <div key={row} className="flex items-center gap-6 px-5 py-4">
              {times(columns).map((i) =>
                i < 2 ? (
                  <Lines key={i} className="min-w-0 flex-1" />
                ) : (
                  <div
                    key={i}
                    className={`flex-1 ${i > 2 ? "max-lg:hidden" : ""}`}
                  >
                    <Bone className="h-4 w-14" />
                  </div>
                ),
              )}
            </div>
          ))}
        </div>
      </div>
    </Skeleton>
  );
}

/** A superadmin page: the title, then number tiles, a search box and a list. */
export function PanelPageSkeleton({
  tiles = 0,
  search = false,
  button = false,
  columns,
}: {
  tiles?: number;
  search?: boolean;
  /** A button such as "Add clinic" */
  button?: boolean;
  columns: number;
}) {
  return (
    <>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <Bone className="h-8 w-44" />
        {button && <Bone className="h-10 w-28 rounded-lg bg-blue-200" />}
      </div>
      {tiles > 0 && (
        <>
          <OverviewTilesSkeleton count={tiles} />
          <Bone className="mb-4 h-6 w-24" />
        </>
      )}
      {search && <Bone className="mb-4 h-10 w-full max-w-md rounded-lg" />}
      <TableSkeleton columns={columns} />
    </>
  );
}

/** The sidebar with the page beside it, while the login is being checked. */
export function PanelSkeleton() {
  return (
    <div className={styles.shell}>
      <div className={styles.topbar}>
        <Bone className="size-5 bg-slate-300" />
        <Bone className="h-4 w-24 bg-slate-300" />
      </div>
      <div className={styles.sidebar} aria-hidden="true">
        <div className={styles.header}>
          <div className={styles.row}>
            <Bone className="h-5 w-28 bg-slate-300" />
          </div>
        </div>
        <div className={styles.scroll}>
          <div>
            <div className={styles.heading}>
              <Bone className="h-3 w-14 bg-slate-300" />
            </div>
            {times(7).map((i) => (
              <div key={i} className={styles.row}>
                <Bone className="size-4 shrink-0 bg-slate-300" />
                <Bone className="h-3.5 w-24 bg-slate-300" />
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className={styles.content}>
        <div className="mx-auto max-w-6xl">
          <PanelPageSkeleton tiles={6} button columns={7} />
        </div>
      </div>
    </div>
  );
}

export function SuperAdminLoginSkeleton() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-linear-to-b from-[#9cc3dc] to-[#d3d3f0] px-4 py-10">
      <Skeleton className="w-full max-w-sm rounded-2xl bg-white p-8 shadow-xl shadow-blue-950/15">
        <Bone className="h-5 w-28" />
        <Bone className="mt-7 mb-7 h-9 w-60" />
        <FieldBones count={2} />
        <Bone className="mt-6 h-12 w-full rounded-xl bg-blue-200" />
      </Skeleton>
    </div>
  );
}
