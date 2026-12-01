import { useEffect, useState } from 'react';
import { CreditCard, Home } from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import { useToast } from '../../components/common/ToastProvider';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import PaymentModal from '../../components/payments/PaymentModal';

const CARE_SERVICES = [
  { name: 'Home Nursing Visit', price: 800, desc: 'Trained nurse visit for injections, dressing, and clinical monitoring.' },
  { name: 'Post-Operative Home Nursing', price: 1000, desc: 'Structured recovery support following hospital discharge.' },
  { name: 'Elder Care & Vitals Monitoring', price: 700, desc: 'Regular BP, sugar, SpO2 checks, and daily patient assistance.' },
  { name: 'Physiotherapy at Home', price: 900, desc: 'Guided rehabilitation exercises in the comfort of your home.' },
];

export default function PatientHomeCarePage() {
  const toast = useToast();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [payTarget, setPayTarget] = useState(null);
  const [form, setForm] = useState({
    serviceType: CARE_SERVICES[0].name,
    requiredDate: new Date().toISOString().slice(0, 10),
    preferredTime: '10:00 AM',
    address: '',
    patientConditionNotes: '',
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/home-care');
      setRequests(data.requests || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const submitRequest = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/home-care', form);
      toast.success(`Home care request ${data.request.requestCode} submitted`);
      setForm({ ...form, patientConditionNotes: '' });
      setPayTarget(data.request);
      loadData();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Home Care Services</h1>
        <p className="text-sm text-slate-500">Request nursing or home care support and track assigned staff.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
          {CARE_SERVICES.map((svc) => (
            <div key={svc.name} className="card-surface p-5 flex flex-col justify-between">
              <div>
                <Home className="h-5 w-5 text-teal-600" />
                <h3 className="mt-3 font-semibold text-slate-900">{svc.name}</h3>
                <p className="mt-1 text-xs text-slate-600">{svc.desc}</p>
              </div>
              <div className="mt-4 flex items-center justify-between border-t pt-3">
                <span className="font-bold text-slate-900">₹{svc.price} (Demo)</span>
                <button
                  type="button"
                  onClick={() => setForm({ ...form, serviceType: svc.name })}
                  className="text-xs font-semibold text-teal-700 hover:underline"
                >
                  Select →
                </button>
              </div>
            </div>
          ))}
        </div>

        <form onSubmit={submitRequest} className="card-surface p-6 space-y-3 lg:col-span-5">
          <h2 className="text-base font-semibold text-slate-900">Request Home Care Support</h2>
          <select value={form.serviceType} onChange={(e) => setForm({ ...form, serviceType: e.target.value })} className="input-field">
            {CARE_SERVICES.map((s) => (
              <option key={s.name} value={s.name}>{s.name} (₹{s.price})</option>
            ))}
          </select>
          <div className="grid grid-cols-2 gap-3">
            <input type="date" required min={new Date().toISOString().slice(0, 10)} value={form.requiredDate} onChange={(e) => setForm({ ...form, requiredDate: e.target.value })} className="input-field" />
            <input required value={form.preferredTime} onChange={(e) => setForm({ ...form, preferredTime: e.target.value })} className="input-field" placeholder="10:00 AM" />
          </div>
          <textarea required rows={2} placeholder="Residential Address *" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="input-field" />
          <textarea rows={2} placeholder="Patient Condition / Special Instructions" value={form.patientConditionNotes} onChange={(e) => setForm({ ...form, patientConditionNotes: e.target.value })} className="input-field" />
          <button type="submit" className="btn-primary w-full">Submit Home Care Request</button>
        </form>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="card-surface overflow-x-auto">
          <div className="border-b px-5 py-3 font-semibold text-slate-900">My Home Care Requests</div>
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Code</th>
                <th className="px-4 py-3">Service</th>
                <th className="px-4 py-3">Date & Time</th>
                <th className="px-4 py-3">Assigned Staff</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Payment</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {requests.map((r) => (
                <tr key={r._id}>
                  <td className="px-4 py-3 font-mono text-xs">{r.requestCode}</td>
                  <td className="px-4 py-3 text-xs font-medium">{r.serviceType}</td>
                  <td className="px-4 py-3 text-xs">{r.requiredDate} • {r.preferredTime}</td>
                  <td className="px-4 py-3 text-xs">{r.assignedStaffId?.fullName || 'Pending Assignment'}</td>
                  <td className="px-4 py-3"><StatusBadge status={r.status} /></td>
                  <td className="px-4 py-3 text-right">
                    {r.paymentStatus === 'pending' ? (
                      <button onClick={() => setPayTarget(r)} className="btn-secondary py-1 px-2.5 text-xs">
                        <CreditCard className="h-3.5 w-3.5" /> Pay ₹{r.feeAmount}
                      </button>
                    ) : (
                      <StatusBadge status={r.paymentStatus} />
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {payTarget && (
        <PaymentModal
          isOpen={Boolean(payTarget)}
          onClose={() => setPayTarget(null)}
          entityType="home_care"
          entityId={payTarget._id}
          amount={payTarget.feeAmount}
          title={payTarget.serviceType}
          onSuccess={loadData}
        />
      )}
    </div>
  );
}

