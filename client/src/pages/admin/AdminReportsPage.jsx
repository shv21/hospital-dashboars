import { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import { useToast } from '../../components/common/ToastProvider';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const REPORT_TYPES = [
  { value: 'appointments', label: 'Daily & Monthly Appointments' },
  { value: 'doctor_performance', label: 'Doctor Performance' },
  { value: 'patient_registrations', label: 'Patient Registrations' },
  { value: 'revenue', label: 'Revenue & Transactions' },
  { value: 'pharmacy_sales', label: 'Pharmacy Sales' },
  { value: 'diagnostic_bookings', label: 'Diagnostic Bookings' },
  { value: 'equipment_rentals', label: 'Equipment Sales & Rentals' },
];

export default function AdminReportsPage() {
  const toast = useToast();
  const [reportType, setReportType] = useState('appointments');
  const [report, setReport] = useState({ title: '', columns: [], rows: [] });
  const [loading, setLoading] = useState(true);

  const loadReport = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/reports', { params: { type: reportType, format: 'json' } });
      setReport(data);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReport();
  }, [reportType]);

  const exportFile = async (format) => {
    try {
      const res = await api.get('/admin/reports', {
        params: { type: reportType, format },
        responseType: 'blob',
      });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${reportType}-report.${format}`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success(`Exported ${format.toUpperCase()} report`);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Export failed'));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Reports & Analytics</h1>
          <p className="text-sm text-slate-500">Generate operational reports and export as CSV or PDF.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <select value={reportType} onChange={(e) => setReportType(e.target.value)} className="input-field w-60">
            {REPORT_TYPES.map((rt) => (
              <option key={rt.value} value={rt.value}>{rt.label}</option>
            ))}
          </select>
          <button onClick={() => exportFile('csv')} className="btn-secondary">
            <Download className="h-4 w-4" /> Export CSV
          </button>
          <button onClick={() => exportFile('pdf')} className="btn-primary">
            <Download className="h-4 w-4" /> Export PDF
          </button>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="card-surface overflow-x-auto">
          <div className="border-b px-5 py-3 font-semibold text-slate-900">
            {report.title} ({report.rows.length} records)
          </div>
          <table className="w-full text-left text-xs">
            <thead className="border-b bg-slate-50 uppercase text-slate-500">
              <tr>
                {report.columns.map((c) => (
                  <th key={c} className="px-4 py-3">{c}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {report.rows.map((row, idx) => (
                <tr key={idx}>
                  {report.columns.map((c) => (
                    <td key={c} className="px-4 py-2.5 text-slate-700">{String(row[c] ?? '')}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

