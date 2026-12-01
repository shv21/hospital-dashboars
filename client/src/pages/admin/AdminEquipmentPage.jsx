import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import { useToast } from '../../components/common/ToastProvider';
import Modal from '../../components/common/Modal';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export default function AdminEquipmentPage() {
  const toast = useToast();
  const [tab, setTab] = useState('sales');
  const [equipment, setEquipment] = useState([]);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    name: '',
    category: 'Respiratory Support',
    description: '',
    purchasePrice: 5000,
    dailyRentalPrice: 200,
    weeklyRentalPrice: 1200,
    monthlyRentalPrice: 4000,
    stockQuantity: 5,
    rentalStockQuantity: 5,
    availableForSale: true,
    availableForRental: true,
    condition: 'New',
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const [eqRes, reqRes] = await Promise.all([
        api.get('/equipment?includeInactive=true'),
        api.get('/equipment-requests'),
      ]);
      setEquipment(eqRes.data.equipment || []);
      setRequests(reqRes.data.requests || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const addEquipment = async (e) => {
    e.preventDefault();
    try {
      await api.post('/equipment', form);
      toast.success('Equipment added');
      setModalOpen(false);
      loadData();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const updateRequestStatus = async (id, status) => {
    try {
      await api.patch(`/equipment-requests/${id}`, { status });
      toast.success('Request status updated');
      loadData();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (loading) return <LoadingSpinner />;

  const filteredRequests = requests.filter((r) =>
    tab === 'sales' ? r.orderType === 'purchase' : r.orderType === 'rental'
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Medical Equipment Management</h1>
          <p className="text-sm text-slate-500">Separate management for Equipment Sales and Equipment Rentals.</p>
        </div>
        <button onClick={() => setModalOpen(true)} className="btn-primary">
          <Plus className="h-4 w-4" /> Add Equipment
        </button>
      </div>

      <div className="flex gap-2 border-b border-slate-200 pb-2">
        <button
          onClick={() => setTab('sales')}
          className={`rounded-lg px-4 py-2 text-sm font-medium ${tab === 'sales' ? 'bg-teal-600 text-white' : 'text-slate-600 hover:bg-slate-100'}`}
        >
          1. Equipment Sales
        </button>
        <button
          onClick={() => setTab('rentals')}
          className={`rounded-lg px-4 py-2 text-sm font-medium ${tab === 'rentals' ? 'bg-teal-600 text-white' : 'text-slate-600 hover:bg-slate-100'}`}
        >
          2. Equipment Rental
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {equipment
          .filter((eq) => (tab === 'sales' ? eq.availableForSale : eq.availableForRental))
          .map((eq) => (
            <div key={eq._id} className="card-surface p-5">
              <div className="flex justify-between text-xs">
                <span className="font-semibold text-teal-700">{eq.category}</span>
                <span className="text-slate-500">{eq.condition}</span>
              </div>
              <h3 className="mt-2 font-semibold text-slate-900">{eq.name}</h3>
              <p className="mt-1 text-xs text-slate-600">{eq.description}</p>
              {tab === 'sales' ? (
                <div className="mt-4 flex justify-between border-t pt-3 text-sm">
                  <span className="font-bold">₹{eq.purchasePrice}</span>
                  <span className="text-xs text-slate-500">Sale Stock: {eq.stockQuantity}</span>
                </div>
              ) : (
                <div className="mt-4 space-y-1 border-t pt-3 text-xs text-slate-600">
                  <div>Daily: <strong>₹{eq.dailyRentalPrice}</strong> • Weekly: <strong>₹{eq.weeklyRentalPrice}</strong> • Monthly: <strong>₹{eq.monthlyRentalPrice}</strong></div>
                  <div>Rental Units Available: <strong>{eq.rentalStockQuantity}</strong></div>
                </div>
              )}
            </div>
          ))}
      </div>

      <div className="card-surface overflow-x-auto">
        <div className="border-b px-5 py-3 font-semibold text-slate-900">
          {tab === 'sales' ? 'Purchase Orders' : 'Rental Requests'}
        </div>
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Code</th>
              <th className="px-4 py-3">Equipment</th>
              <th className="px-4 py-3">Patient</th>
              <th className="px-4 py-3">Amount</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Update</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredRequests.map((r) => (
              <tr key={r._id}>
                <td className="px-4 py-3 font-mono text-xs">{r.requestCode}</td>
                <td className="px-4 py-3 text-xs">
                  <div className="font-semibold">{r.equipmentName}</div>
                  {r.orderType === 'rental' && <div className="text-slate-500">{r.durationCount}x {r.rentalPlan}</div>}
                </td>
                <td className="px-4 py-3 text-xs">{r.patientId?.fullName}</td>
                <td className="px-4 py-3 font-semibold">₹{r.totalAmount}</td>
                <td className="px-4 py-3"><StatusBadge status={r.status} /></td>
                <td className="px-4 py-3 text-right">
                  <select
                    value={r.status}
                    onChange={(e) => updateRequestStatus(r._id, e.target.value)}
                    className="input-field inline-block w-36 py-1 text-xs"
                  >
                    <option value="pending">Pending</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="shipped">Shipped</option>
                    <option value="delivered">Delivered</option>
                    <option value="active">Active Rental</option>
                    <option value="returned">Returned</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Add Medical Equipment">
        <form onSubmit={addEquipment} className="space-y-3">
          <input required placeholder="Equipment Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-field" />
          <input placeholder="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="input-field" />
          <textarea placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input-field" />
          <div className="grid grid-cols-2 gap-3">
            <input type="number" placeholder="Purchase Price (₹)" value={form.purchasePrice} onChange={(e) => setForm({ ...form, purchasePrice: Number(e.target.value) })} className="input-field" />
            <input type="number" placeholder="Sale Stock" value={form.stockQuantity} onChange={(e) => setForm({ ...form, stockQuantity: Number(e.target.value) })} className="input-field" />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <input type="number" placeholder="Daily Rent" value={form.dailyRentalPrice} onChange={(e) => setForm({ ...form, dailyRentalPrice: Number(e.target.value) })} className="input-field" />
            <input type="number" placeholder="Weekly Rent" value={form.weeklyRentalPrice} onChange={(e) => setForm({ ...form, weeklyRentalPrice: Number(e.target.value) })} className="input-field" />
            <input type="number" placeholder="Monthly Rent" value={form.monthlyRentalPrice} onChange={(e) => setForm({ ...form, monthlyRentalPrice: Number(e.target.value) })} className="input-field" />
          </div>
          <button type="submit" className="btn-primary w-full">Save Equipment</button>
        </form>
      </Modal>
    </div>
  );
}

