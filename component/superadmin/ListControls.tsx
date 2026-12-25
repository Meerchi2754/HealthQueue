import { PAGE_SIZE } from "@/services/superadmin/platform";
import Form from "next/form";
import Link from "next/link";

const BUTTON =
  "flex h-10 items-center rounded-lg border border-slate-300 bg-white px-4 text-sm font-medium transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-blue-700";

export type ListSearchParams = Promise<{
  q?: string | string[];
  page?: string | string[];
}>;

/** Reads the search text and page number from the address. */
export async function readListParams(searchParams: ListSearchParams) {
  const { q, page } = await searchParams;
  const number = Number(page);
  return {
    query: typeof q === "string" ? q.trim().slice(0, 100) : "",
    page: Number.isInteger(number) && number > 0 && number < 100000 ? number : 1,
  };
}

export function SearchBox({
  label,
  query,
}: {
  label: string;
  query: string;
}) {
  return (
    <Form action="" role="search" className="mb-4 flex max-w-md gap-2">
      <input
        type="search"
        name="q"
        defaultValue={query}
        aria-label={label}
        placeholder={label}
        className="h-10 min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-3.5 text-sm placeholder:text-slate-500 focus:border-blue-700 focus:ring-4 focus:ring-blue-100 focus:outline-none"
      />
      <button type="submit" className={`${BUTTON} cursor-pointer`}>
        Search
      </button>
    </Form>
  );
}

export function Pager({
  total,
  page,
  query,
}: {
  total: number;
  page: number;
  query: string;
}) {
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  if (pages === 1 && page === 1) return null;
  const link = (target: number) =>
    `?${new URLSearchParams({ ...(query && { q: query }), page: String(target) })}`;

  return (
    <nav aria-label="Pages" className="mt-4 flex items-center gap-3 text-sm">
      {page > 1 && (
        <Link href={link(Math.min(page - 1, pages))} className={BUTTON}>
          Previous
        </Link>
      )}
      <span className="text-slate-600 tabular-nums">
        Page {page} of {pages}
      </span>
      {page < pages && (
        <Link href={link(page + 1)} className={BUTTON}>
          Next
        </Link>
      )}
    </nav>
  );
}
