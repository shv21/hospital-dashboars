import { useEffect, useState } from 'react';
import { CreditCard, Download, FlaskConical, Search } from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import { useToast } from '../../components/common/ToastProvider';
import Modal from '../../components/common/Modal';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import PaymentModal from '../../components/payments/PaymentModal';

export default function PatientDiagnosticsPage() {
  const toast = useToast();
  const [tests, setTests] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [bookTarget, setBookTarget] = useState(null);
  const [payTarget, setPayTarget] = useState(null);
  const [form, setForm] = useState({
    preferredDate: new Date().toISOString().slice(0, 10),
    collectionType: 'home_collection',
    address: '',
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const [tRes, bRes] = await Promise.all([
        api.get('/diagnostics', { params: { search: search || undefined } }),
        api.get('/lab-bookings'),
      ]);
      setTests(tRes.data.tests || []);
      setBookings(bRes.data.bookings || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const submitBooking = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/lab-bookings', { testId: bookTarget._id, ...form });
      toast.success(`Diagnostic booking ${data.booking.bookingCode} created`);
      setBookTarget(null);
      setPayTarget(data.booking);
      loadData();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const downloadReport = async (fileKey, name = 'lab-report.pdf') => {
    try {
      const res = await api.get(`/files/${fileKey}`, { responseType: 'blob' });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement('a');
      a.href = url;
      a.download = name;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Unable to download report'));
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Diagnostic Lab Tests & Reports</h1>
          <p className="text-sm text-slate-500">Browse tests, view preparation instructions, book home sample collection, and download reports.</p>
        </div>
        <div className="flex gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && loadData()} placeholder="Search tests..." className="input-field pl-9 w-56" />
          </div>
          <button onClick={loadData} className="btn-secondary">Search</button>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {tests.map((t) => (
              <div key={t._id} className="card-surface p-5 flex flex-col justify-between">
                <div>
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold text-teal-700">{t.category}</span>
                    {t.isDemoData && <span className="badge-demo">Demo Price</span>}
                  </div>
                  <h3 className="mt-2 font-semibold text-slate-900">{t.name}</h3>
                  <p className="mt-1 text-xs text-slate-600">{t.description}</p>
                  <p className="mt-2 text-xs text-slate-500">Prep: {t.preparationInstructions}</p>
                </div>
                <div className="mt-4 flex items-center justify-between border-t pt-3">
                  <span className="font-bold text-slate-900">₹{t.price}</span>
                  <button onClick={() => setBookTarget(t)} className="btn-primary py-1.5 px-3 text-xs">
                    <FlaskConical className="h-3.5 w-3.5" /> Book Test
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="card-surface overflow-x-auto">
            <div className="border-b px-5 py-3 font-semibold text-slate-900">My Diagnostic Bookings</div>
            <table className="w-full text-left text-sm">
              <thead className="border-b bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Booking</th>
                  <th className="px-4 py-3">Test</th>
                  <th className="px-4 py-3">Date & Collection</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {bookings.map((b) => (
                  <tr key={b._id}>
                    <td className="px-4 py-3 font-mono text-xs">{b.bookingCode}</td>
                    <td className="px-4 py-3 text-xs font-medium">{b.testName} (₹{b.price})</td>
                    <td className="px-4 py-3 text-xs">{b.preferredDate} • {b.collectionType.replace(/_/g, ' ')}</td>
                    <td className="px-4 py-3"><StatusBadge status={b.status} /></td>
                    <td className="px-4 py-3 text-right space-x-2">
                      {b.paymentStatus === 'pending' && (
                        <button onClick={() => setPayTarget(b)} className="btn-secondary py-1 px-2.5 text-xs">
                          <CreditCard className="h-3.5 w-3.5" /> Pay
                        </button>
                      )}
                      {b.report && (
                        <button onClick={() => downloadReport(b.report.fileKey, b.report.originalName)} className="btn-primary py-1 px-2.5 text-xs">
                          <Download className="h-3.5 w-3.5" /> Report
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      <Modal isOpen={Boolean(bookTarget)} onClose={() => setBookTarget(null)} title={`Book ${bookTarget?.name}`}>
        <form onSubmit={submitBooking} className="space-y-3">
          <input type="date" required min={new Date().toISOString().slice(0, 10)} value={form.preferredDate} onChange={(e) => setForm({ ...form, preferredDate: e.target.value })} className="input-field" />
          <select value={form.collectionType} onChange={(e) => setForm({ ...form, collectionType: e.target.value })} className="input-field">
            <option value="home_collection">Home Sample Collection</option>
            <option value="lab_visit">Visit Diagnostic Lab</option>
          </select>
          {form.collectionType === 'home_collection' && (
            <textarea required placeholder="Full Home Address for Sample Collection" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="input-field" />
          )}
          <button type="submit" className="btn-primary w-full">Confirm Lab Booking (₹{bookTarget?.price})</button>
        </form>
      </Modal>

      {payTarget && (
        <PaymentModal
          isOpen={Boolean(payTarget)}
          onClose={() => setPayTarget(null)}
          entityType="lab_booking"
          entityId={payTarget._id}
          amount={payTarget.price}
          title={payTarget.testName}
          onSuccess={loadData}
        />
      )}
    </div>
  );
}

