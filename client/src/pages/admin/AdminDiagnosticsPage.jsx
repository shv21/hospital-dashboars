import { useEffect, useState } from 'react';
import { Plus, Upload } from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import { useToast } from '../../components/common/ToastProvider';
import Modal from '../../components/common/Modal';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export default function AdminDiagnosticsPage() {
  const toast = useToast();
  const [tests, setTests] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [testModal, setTestModal] = useState(false);
  const [reportModal, setReportModal] = useState(null);
  const [reportFile, setReportFile] = useState(null);
  const [reportSummary, setReportSummary] = useState('');
  const [testForm, setTestForm] = useState({
    name: '',
    category: 'Blood Tests',
    price: 400,
    description: '',
    preparationInstructions: '',
    sampleType: 'Blood',
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const [tRes, bRes, sRes] = await Promise.all([
        api.get('/diagnostics?includeInactive=true'),
        api.get('/lab-bookings'),
        api.get('/admin/staff').catch(() => ({ data: { users: [] } })),
      ]);
      setTests(tRes.data.tests || []);
      setBookings(bRes.data.bookings || []);
      setStaff((sRes.data.users || []).filter((u) => u.role === 'lab_staff' || u.role === 'admin'));
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const createTest = async (e) => {
    e.preventDefault();
    try {
      await api.post('/diagnostics', testForm);
      toast.success('Diagnostic test added');
      setTestModal(false);
      loadData();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const updateBooking = async (id, patch) => {
    try {
      await api.patch(`/lab-bookings/${id}`, patch);
      toast.success('Lab booking updated');
      loadData();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const uploadReport = async (e) => {
    e.preventDefault();
    if (!reportFile) return toast.error('Select a PDF or image report file');
    const fd = new FormData();
    fd.append('file', reportFile);
    fd.append('summary', reportSummary);
    try {
      await api.post(`/lab-bookings/${reportModal._id}/report`, fd);
      toast.success('Protected lab report uploaded and patient notified');
      setReportModal(null);
      setReportFile(null);
      setReportSummary('');
      loadData();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Diagnostic Lab Management</h1>
          <p className="text-sm text-slate-500">Manage test catalog, assign lab personnel, and upload protected lab reports.</p>
        </div>
        <button onClick={() => setTestModal(true)} className="btn-primary">
          <Plus className="h-4 w-4" /> Add Diagnostic Test
        </button>
      </div>

      {/* Lab Bookings */}
      <div className="card-surface overflow-x-auto">
        <div className="border-b border-slate-200 px-5 py-3.5 font-semibold text-slate-900">Lab Bookings Queue</div>
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Booking</th>
              <th className="px-4 py-3">Patient</th>
              <th className="px-4 py-3">Test & Collection</th>
              <th className="px-4 py-3">Assigned Staff</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {bookings.map((b) => (
              <tr key={b._id}>
                <td className="px-4 py-3 font-mono text-xs">{b.bookingCode}</td>
                <td className="px-4 py-3 text-xs">
                  <div className="font-semibold text-slate-900">{b.patientId?.fullName}</div>
                  <div className="text-slate-500">{b.preferredDate}</div>
                </td>
                <td className="px-4 py-3 text-xs">
                  <div className="font-medium">{b.testName} (₹{b.price})</div>
                  <div className="text-slate-500 capitalize">{b.collectionType.replace(/_/g, ' ')}</div>
                </td>
                <td className="px-4 py-3">
                  <select
                    value={b.assignedStaffId?._id || ''}
                    onChange={(e) => updateBooking(b._id, { assignedStaffId: e.target.value })}
                    className="input-field py-1 text-xs w-40"
                  >
                    <option value="">Unassigned</option>
                    {staff.map((s) => (
                      <option key={s._id} value={s._id}>{s.fullName}</option>
                    ))}
                  </select>
                </td>
                <td className="px-4 py-3">
                  <StatusBadge status={b.status} />
                </td>
                <td className="px-4 py-3 text-right space-x-2">
                  <select
                    value={b.status}
                    onChange={(e) => updateBooking(b._id, { status: e.target.value })}
                    className="input-field inline-block w-36 py-1 text-xs"
                  >
                    <option value="pending">Pending</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="sample_collected">Sample Collected</option>
                    <option value="processing">Processing</option>
                    <option value="report_ready">Report Ready</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                  <button onClick={() => setReportModal(b)} className="inline-flex items-center gap-1 rounded-lg bg-teal-600 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-teal-700">
                    <Upload className="h-3.5 w-3.5" /> {b.report ? 'Replace Report' : 'Upload Report'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Diagnostic Tests Catalog */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {tests.map((t) => (
          <div key={t._id} className="card-surface p-4">
            <div className="flex justify-between items-center text-xs">
              <span className="font-semibold text-teal-700">{t.category}</span>
              <StatusBadge status={t.isActive ? 'active' : 'inactive'} />
            </div>
            <h3 className="mt-2 font-semibold text-slate-900">{t.name}</h3>
            <p className="mt-1 text-xs text-slate-500">{t.preparationInstructions}</p>
            <div className="mt-3 font-bold text-slate-900">₹{t.price}</div>
          </div>
        ))}
      </div>

      <Modal isOpen={testModal} onClose={() => setTestModal(false)} title="Add Diagnostic Test">
        <form onSubmit={createTest} className="space-y-3">
          <input required placeholder="Test Name" value={testForm.name} onChange={(e) => setTestForm({ ...testForm, name: e.target.value })} className="input-field" />
          <select value={testForm.category} onChange={(e) => setTestForm({ ...testForm, category: e.target.value })} className="input-field">
            {['Blood Tests', 'Urine Tests', 'Thyroid Tests', 'Diabetes Tests', 'Liver Function Tests', 'Kidney Function Tests', 'Lipid Profile', 'Complete Blood Count'].map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <input type="number" required placeholder="Price (₹)" value={testForm.price} onChange={(e) => setTestForm({ ...testForm, price: Number(e.target.value) })} className="input-field" />
          <textarea placeholder="Description" value={testForm.description} onChange={(e) => setTestForm({ ...testForm, description: e.target.value })} className="input-field" />
          <input placeholder="Preparation Instructions" value={testForm.preparationInstructions} onChange={(e) => setTestForm({ ...testForm, preparationInstructions: e.target.value })} className="input-field" />
          <button type="submit" className="btn-primary w-full">Save Test</button>
        </form>
      </Modal>

      <Modal isOpen={Boolean(reportModal)} onClose={() => setReportModal(null)} title={`Upload Report • ${reportModal?.bookingCode}`}>
        <form onSubmit={uploadReport} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Report File (PDF / Image) *</label>
            <input type="file" accept=".pdf,image/*" onChange={(e) => setReportFile(e.target.files?.[0] || null)} className="input-field" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Lab Summary Notes</label>
            <textarea rows={3} value={reportSummary} onChange={(e) => setReportSummary(e.target.value)} className="input-field" placeholder="Optional clinical remarks..." />
          </div>
          <button type="submit" className="btn-primary w-full">Upload Protected Report</button>
        </form>
      </Modal>
    </div>
  );
}

