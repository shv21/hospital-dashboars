import { useEffect, useState } from 'react';
import { Download, Upload } from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import { useToast } from '../../components/common/ToastProvider';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import StatusBadge from '../../components/common/StatusBadge';

export default function PatientMedicalRecordsPage() {
  const toast = useToast();
  const [records, setRecords] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState('');
  const [file, setFile] = useState(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [recRes, rxRes, payRes] = await Promise.all([
        api.get('/medical-records'),
        api.get('/prescriptions'),
        api.get('/payments/history'),
      ]);
      setRecords(recRes.data.records || []);
      setPrescriptions(rxRes.data.prescriptions || []);
      setPayments(payRes.data.payments || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const uploadDoc = async (e) => {
    e.preventDefault();
    if (!file) return toast.error('Choose a document to upload');
    const fd = new FormData();
    fd.append('file', file);
    fd.append('title', title || file.name);
    fd.append('category', 'uploaded_document');
    try {
      await api.post('/medical-records', fd);
      toast.success('Medical document securely uploaded');
      setTitle('');
      setFile(null);
      loadData();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const downloadProtected = async (fileKey, name) => {
    try {
      const res = await api.get(`/files/${fileKey}`, { responseType: 'blob' });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement('a');
      a.href = url;
      a.download = name || 'document';
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Download failed'));
    }
  };

  const downloadRxPdf = async (rx) => {
    try {
      const res = await api.get(`/prescriptions/${rx._id}/pdf`, { responseType: 'blob' });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${rx.prescriptionCode}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Medical Records & Payment Receipts</h1>
        <p className="text-sm text-slate-500">Protected storage for prescriptions, lab reports, personal medical uploads, and receipts.</p>
      </div>

      {/* Upload Document */}
      <form onSubmit={uploadDoc} className="card-surface p-5 flex flex-wrap items-end gap-3">
        <div className="flex-1 min-w-[200px]">
          <label className="mb-1 block text-xs font-medium text-slate-700">Document Title</label>
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Prior Discharge Summary" className="input-field" />
        </div>
        <div className="flex-1 min-w-[200px]">
          <label className="mb-1 block text-xs font-medium text-slate-700">Protected File (PDF / Image)</label>
          <input type="file" accept=".pdf,image/*" onChange={(e) => setFile(e.target.files?.[0] || null)} className="input-field" />
        </div>
        <button type="submit" className="btn-primary">
          <Upload className="h-4 w-4" /> Upload Record
        </button>
      </form>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Prescriptions */}
        <div className="card-surface p-5 space-y-3">
          <h2 className="font-semibold text-slate-900">Doctor Prescriptions ({prescriptions.length})</h2>
          {prescriptions.map((rx) => (
            <div key={rx._id} className="flex items-center justify-between rounded-lg border p-3 text-xs">
              <div>
                <div className="font-semibold text-slate-900">{rx.prescriptionCode} • {rx.doctorId?.fullName}</div>
                <div className="text-slate-500">{rx.diagnosis}</div>
              </div>
              <button onClick={() => downloadRxPdf(rx)} className="btn-secondary py-1 px-2.5 text-xs">
                <Download className="h-3.5 w-3.5" /> PDF
              </button>
            </div>
          ))}
        </div>

        {/* Uploaded Documents & Lab Reports */}
        <div className="card-surface p-5 space-y-3">
          <h2 className="font-semibold text-slate-900">Lab Reports & Uploaded Documents ({records.length})</h2>
          {records.map((rec) => (
            <div key={rec._id} className="flex items-center justify-between rounded-lg border p-3 text-xs">
              <div>
                <div className="font-semibold text-slate-900">{rec.title}</div>
                <div className="text-slate-500 capitalize">{rec.category.replace(/_/g, ' ')} • {new Date(rec.createdAt).toLocaleDateString()}</div>
              </div>
              <button onClick={() => downloadProtected(rec.fileKey, rec.originalName)} className="btn-secondary py-1 px-2.5 text-xs">
                <Download className="h-3.5 w-3.5" /> Download
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Payment Receipts */}
      <div className="card-surface overflow-x-auto">
        <div className="border-b px-5 py-3 font-semibold text-slate-900">Payment History & Receipts</div>
        <table className="w-full text-left text-xs">
          <thead className="border-b bg-slate-50 uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Transaction</th>
              <th className="px-4 py-3">Service</th>
              <th className="px-4 py-3">Amount</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {payments.map((p) => (
              <tr key={p._id}>
                <td className="px-4 py-2.5 font-mono">{p.transactionCode}</td>
                <td className="px-4 py-2.5 capitalize">{p.entityType.replace(/_/g, ' ')}</td>
                <td className="px-4 py-2.5 font-semibold">₹{p.amount}</td>
                <td className="px-4 py-2.5"><StatusBadge status={p.status} /></td>
                <td className="px-4 py-2.5 text-slate-500">{new Date(p.createdAt).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

