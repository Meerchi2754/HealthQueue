export default function StatTile({
  label,
  value,
  detail,
}: {
  label: string;
  value: string | number;
  detail?: string;
}) {
  return (
    <div className="bg-white px-6 py-5">
      <p className="text-sm text-slate-600">{label}</p>
      <p className="mt-1 text-3xl font-bold tracking-tight tabular-nums">
        {value}
      </p>
      {detail && (
        <p className="mt-1 text-sm text-slate-600 tabular-nums">{detail}</p>
      )}
    </div>
  );
}
