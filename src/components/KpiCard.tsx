export function KpiCard({
  label,
  value,
  sub,
  subTone = 'neutral',
}: {
  label: string;
  value: string;
  sub?: React.ReactNode;
  subTone?: 'up' | 'down' | 'neutral';
}) {
  const toneClass =
    subTone === 'up' ? 'text-emerald-600' : subTone === 'down' ? 'text-rose-600' : 'text-slate-500';
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <p className="text-xs font-medium text-slate-500">{label}</p>
      <p className="mt-1 text-xl font-bold tabular-nums tracking-tight sm:text-2xl">{value}</p>
      {sub && <p className={`mt-1 text-xs font-medium ${toneClass}`}>{sub}</p>}
    </div>
  );
}
