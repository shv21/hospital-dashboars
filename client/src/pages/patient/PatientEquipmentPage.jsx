import { useEffect, useState } from 'react';
import { CreditCard } from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import { useToast } from '../../components/common/ToastProvider';
import Modal from '../../components/common/Modal';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import PaymentModal from '../../components/payments/PaymentModal';

export default function PatientEquipmentPage() {
  const toast = useToast();
  const [equipment, setEquipment] = useState([]);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalTarget, setModalTarget] = useState(null);
  const [orderType, setOrderType] = useState('rental');
  const [rentalPlan, setRentalPlan] = useState('weekly');
  const [durationCount, setDurationCount] = useState(1);
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [payTarget, setPayTarget] = useState(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [eqRes, rRes] = await Promise.all([api.get('/equipment'), api.get('/equipment-requests')]);
      setEquipment(eqRes.data.equipment || []);
      setRequests(rRes.data.requests || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const calcTotal = () => {
    if (!modalTarget) return 0;
    if (orderType === 'purchase') return modalTarget.purchasePrice;
    const rate =
      rentalPlan === 'monthly'
        ? modalTarget.monthlyRentalPrice
        : rentalPlan === 'weekly'
          ? modalTarget.weeklyRentalPrice
          : modalTarget.dailyRentalPrice;
    return rate * Number(durationCount || 1);
  };

  const submitRequest = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/equipment-requests', {
        equipmentId: modalTarget._id,
        orderType,
        rentalPlan: orderType === 'rental' ? rentalPlan : 'none',
        durationCount: Number(durationCount),
        deliveryAddress,
      });
      toast.success(`Request ${data.request.requestCode} submitted`);
      setModalTarget(null);
      setPayTarget(data.request);
      loadData();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Medical Equipment Sales & Rentals</h1>
        <p className="text-sm text-slate-500">Purchase medical tools or book daily, weekly, and monthly equipment rentals.</p>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {equipment.map((eq) => (
          <div key={eq._id} className="card-surface p-5 flex flex-col justify-between">
            <div>
              <div className="flex justify-between text-xs">
                <span className="font-semibold text-teal-700">{eq.category}</span>
                {eq.isDemoData && <span className="badge-demo">Demo Rates</span>}
              </div>
              <h3 className="mt-2 text-lg font-semibold text-slate-900">{eq.name}</h3>
              <p className="mt-1 text-xs text-slate-600">{eq.description}</p>
              <div className="mt-3 grid grid-cols-2 gap-2 rounded-lg bg-slate-50 p-3 text-xs">
                <div>Purchase: <strong>₹{eq.purchasePrice}</strong></div>
                <div>Daily Rent: <strong>₹{eq.dailyRentalPrice}/day</strong></div>
                <div>Weekly Rent: <strong>₹{eq.weeklyRentalPrice}/wk</strong></div>
                <div>Monthly Rent: <strong>₹{eq.monthlyRentalPrice}/mo</strong></div>
              </div>
            </div>
            <div className="mt-4 flex gap-2">
              {eq.availableForRental && (
                <button
                  onClick={() => {
                    setModalTarget(eq);
                    setOrderType('rental');
                  }}
                  className="btn-primary flex-1 py-2 text-xs"
                >
                  Rent Equipment
                </button>
              )}
              {eq.availableForSale && (
                <button
                  onClick={() => {
                    setModalTarget(eq);
                    setOrderType('purchase');
                  }}
                  className="btn-secondary flex-1 py-2 text-xs"
                >
                  Purchase
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="card-surface overflow-x-auto">
        <div className="border-b px-5 py-3 font-semibold text-slate-900">My Equipment Purchases & Rentals</div>
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Code</th>
              <th className="px-4 py-3">Equipment</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Amount</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Payment</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {requests.map((r) => (
              <tr key={r._id}>
                <td className="px-4 py-3 font-mono text-xs">{r.requestCode}</td>
                <td className="px-4 py-3 text-xs font-medium">{r.equipmentName}</td>
                <td className="px-4 py-3 text-xs capitalize">{r.orderType} {r.orderType === 'rental' ? `(${r.durationCount} ${r.rentalPlan})` : ''}</td>
                <td className="px-4 py-3 font-semibold">₹{r.totalAmount}</td>
                <td className="px-4 py-3"><StatusBadge status={r.status} /></td>
                <td className="px-4 py-3 text-right">
                  {r.paymentStatus === 'pending' ? (
                    <button onClick={() => setPayTarget(r)} className="btn-secondary py-1 px-2.5 text-xs">
                      <CreditCard className="h-3.5 w-3.5" /> Pay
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

      <Modal isOpen={Boolean(modalTarget)} onClose={() => setModalTarget(null)} title={`${orderType === 'rental' ? 'Rent' : 'Purchase'} • ${modalTarget?.name}`}>
        <form onSubmit={submitRequest} className="space-y-3">
          {orderType === 'rental' && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">Rental Plan</label>
                <select value={rentalPlan} onChange={(e) => setRentalPlan(e.target.value)} className="input-field">
                  <option value="daily">Daily (₹{modalTarget?.dailyRentalPrice})</option>
                  <option value="weekly">Weekly (₹{modalTarget?.weeklyRentalPrice})</option>
                  <option value="monthly">Monthly (₹{modalTarget?.monthlyRentalPrice})</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">Duration Count</label>
                <input type="number" min="1" value={durationCount} onChange={(e) => setDurationCount(e.target.value)} className="input-field" />
              </div>
            </div>
          )}
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Delivery Address *</label>
            <textarea required rows={2} value={deliveryAddress} onChange={(e) => setDeliveryAddress(e.target.value)} className="input-field" />
          </div>
          <div className="rounded-lg bg-slate-50 p-3 flex justify-between text-sm font-bold border">
            <span>Total Charge</span>
            <span>₹{calcTotal()}</span>
          </div>
          <button type="submit" className="btn-primary w-full">Submit Request</button>
        </form>
      </Modal>

      {payTarget && (
        <PaymentModal
          isOpen={Boolean(payTarget)}
          onClose={() => setPayTarget(null)}
          entityType="equipment"
          entityId={payTarget._id}
          amount={payTarget.totalAmount}
          title={payTarget.equipmentName}
          onSuccess={loadData}
        />
      )}
    </div>
  );
}

