export type Column = { label: string; number?: boolean };

/** A plain table. It scrolls sideways on small screens. */
export default function DataTable({
  caption,
  columns,
  rows,
  empty,
}: {
  /** Read out by screen readers */
  caption: string;
  columns: Column[];
  rows: { key: React.Key; cells: React.ReactNode[] }[];
  empty: string;
}) {
  if (rows.length === 0) {
    return (
      <p className="rounded-2xl border border-slate-200 bg-white px-6 py-10 text-slate-600">
        {empty}
      </p>
    );
  }

  const align = (index: number) =>
    columns[index].number ? "text-right tabular-nums" : "text-left";

  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
      <table className="w-full text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
          <tr>
            {columns.map((column, index) => (
              <th
                key={column.label}
                scope="col"
                className={`px-5 py-3 font-medium whitespace-nowrap ${align(index)}`}
              >
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200">
          {rows.map((row) => (
            <tr key={row.key} className="hover:bg-slate-50">
              {row.cells.map((cell, index) => (
                <td
                  key={columns[index].label}
                  className={`px-5 py-3.5 align-top whitespace-nowrap ${align(index)}`}
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
