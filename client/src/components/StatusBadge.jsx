const styles = {
  Applied: 'bg-slate-100 text-slate-700',
  Shortlisted: 'bg-blue-50 text-blue-700 border border-blue-200',
  Interview: 'bg-amber-50 text-amber-700 border border-amber-200',
  Rejected: 'bg-red-50 text-red-700 border border-red-200',
  open: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
  closed: 'bg-slate-100 text-slate-600',
  verified: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
  pending: 'bg-amber-50 text-amber-700 border border-amber-200',
  rejected: 'bg-red-50 text-red-700 border border-red-200',
};

export default function StatusBadge({ status }) {
  const cls = styles[status] || 'bg-slate-100 text-slate-700';
  return (
    <span className={`inline-block text-xs font-medium px-2.5 py-0.5 rounded capitalize ${cls}`}>
      {status}
    </span>
  );
}