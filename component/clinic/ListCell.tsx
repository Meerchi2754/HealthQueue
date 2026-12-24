/** One value in a clinic list: labelled on small screens, a plain column on large ones. */
export default function ListCell({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-baseline justify-between gap-4 lg:block">
      <span className="text-sm text-slate-600 lg:sr-only">{label}</span>
      <div className="min-w-0 text-right lg:text-left">{children}</div>
    </div>
  );
}
