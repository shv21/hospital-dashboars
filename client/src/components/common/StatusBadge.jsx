const STATUS_STYLES = {
  pending: 'bg-amber-50 text-amber-700 border-amber-200',
  requested: 'bg-amber-50 text-amber-700 border-amber-200',
  confirmed: 'bg-blue-50 text-blue-700 border-blue-200',
  approved: 'bg-blue-50 text-blue-700 border-blue-200',
  assigned: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  in_progress: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  sample_collected: 'bg-cyan-50 text-cyan-700 border-cyan-200',
  processing: 'bg-cyan-50 text-cyan-700 border-cyan-200',
  shipped: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  active: 'bg-teal-50 text-teal-700 border-teal-200',
  completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  delivered: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  paid: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  success: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  verified: 'bg-teal-50 text-teal-700 border-teal-200',
  report_ready: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  rescheduled: 'bg-purple-50 text-purple-700 border-purple-200',
  cancelled: 'bg-rose-50 text-rose-700 border-rose-200',
  rejected: 'bg-rose-50 text-rose-700 border-rose-200',
  failed: 'bg-rose-50 text-rose-700 border-rose-200',
  no_show: 'bg-slate-100 text-slate-700 border-slate-300',
  inactive: 'bg-slate-100 text-slate-600 border-slate-300',
  refunded: 'bg-slate-100 text-slate-700 border-slate-300',
  returned: 'bg-slate-100 text-slate-700 border-slate-300',
};

export default function StatusBadge({ status }) {
  const key = String(status || 'pending').toLowerCase();
  const style = STATUS_STYLES[key] || 'bg-slate-100 text-slate-700 border-slate-200';
  const label = key.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${style}`}>
      {label}
    </span>
  );
}

