/** A heading with a short note, beside the form it belongs to. */
export default function SettingsSection({
  title,
  text,
  children,
  stacked = false,
}: {
  title: string;
  text: string;
  children: React.ReactNode;
  /** Puts the heading above the form, for narrow columns */
  stacked?: boolean;
}) {
  return (
    <section className={`grid gap-5 ${
        stacked ? "py-8" : "py-10 md:grid-cols-[1fr_1.8fr] md:gap-12"
      }`}>
      <div>
        <h2 className="text-xl font-bold">{title}</h2>
        <p className="mt-1 leading-relaxed text-slate-600">{text}</p>
      </div>
      <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        {children}
      </div>
    </section>
  );
}
