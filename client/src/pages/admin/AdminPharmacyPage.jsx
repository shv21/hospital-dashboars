import { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle, Plus } from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import { useToast } from '../../components/common/ToastProvider';
import Modal from '../../components/common/Modal';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export default function AdminPharmacyPage() {
  const toast = useToast();
  const [medicines, setMedicines] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lowStockOnly, setLowStockOnly] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    name: '',
    brand: '',
    composition: '',
    strength: '',
    category: 'General',
    price: 50,
    stockQuantity: 50,
    lowStockThreshold: 15,
    expiryDate: new Date(Date.now() + 365 * 86400000).toISOString().slice(0, 10),
    supplierName: '',
    requiresPrescription: false,
    description: '',
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const [mRes, oRes] = await Promise.all([
        api.get('/medicines', { params: { includeInactive: true, lowStockOnly } }),
        api.get('/orders'),
      ]);
      setMedicines(mRes.data.medicines || []);
      setOrders(oRes.data.orders || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [lowStockOnly]);

  const addMedicine = async (e) => {
    e.preventDefault();
    try {
      await api.post('/medicines', form);
      toast.success('Medicine added to inventory');
      setModalOpen(false);
      loadData();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const updateOrder = async (id, patch) => {
    try {
      await api.patch(`/orders/${id}`, patch);
      toast.success('Order updated');
      loadData();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const downloadRxFile = async (fileKey) => {
    try {
      const res = await api.get(`/files/${fileKey}`, { responseType: 'blob' });
      const url = URL.createObjectURL(res.data);
      window.open(url, '_blank');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Unable to open prescription'));
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Pharmacy Inventory & Orders</h1>
          <p className="text-sm text-slate-500">Track stock, expiry dates, verify prescriptions, and manage deliveries.</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setLowStockOnly(!lowStockOnly)}
            className={`btn-secondary ${lowStockOnly ? 'border-amber-400 bg-amber-50 text-amber-800' : ''}`}
          >
            <AlertTriangle className="h-4 w-4 text-amber-600" />
            {lowStockOnly ? 'Showing Low Stock' : 'Low Stock Filter'}
          </button>
          <button onClick={() => setModalOpen(true)} className="btn-primary">
            <Plus className="h-4 w-4" /> Add Medicine
          </button>
        </div>
      </div>

      {/* Inventory Table */}
      <div className="card-surface overflow-x-auto">
        <div className="border-b border-slate-200 px-5 py-3 font-semibold text-slate-900">Medicine Inventory</div>
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Medicine</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Stock</th>
              <th className="px-4 py-3">Expiry</th>
              <th className="px-4 py-3">Rx Rule</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {medicines.map((m) => {
              const isLow = m.stockQuantity <= m.lowStockThreshold;
              return (
                <tr key={m._id}>
                  <td className="px-4 py-3">
                    <div className="font-semibold text-slate-900">{m.name} ({m.strength})</div>
                    <div className="text-xs text-slate-500">{m.brand} • {m.composition}</div>
                  </td>
                  <td className="px-4 py-3 text-xs">{m.category}</td>
                  <td className="px-4 py-3 font-semibold">₹{m.price}</td>
                  <td className="px-4 py-3">
                    <span className={`font-semibold ${isLow ? 'text-rose-600' : 'text-slate-900'}`}>
                      {m.stockQuantity} units
                    </span>
                    {isLow && <span className="ml-2 text-[11px] text-amber-700 font-medium">(Low)</span>}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600">{new Date(m.expiryDate).toLocaleDateString()}</td>
                  <td className="px-4 py-3 text-xs">
                    {m.requiresPrescription ? (
                      <span className="rounded bg-rose-50 px-2 py-0.5 text-rose-700 font-medium">Rx Required</span>
                    ) : (
                      <span className="rounded bg-slate-100 px-2 py-0.5 text-slate-600">OTC</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Orders Queue */}
      <div className="card-surface overflow-x-auto">
        <div className="border-b border-slate-200 px-5 py-3 font-semibold text-slate-900">Pharmacy Orders</div>
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Order</th>
              <th className="px-4 py-3">Patient</th>
              <th className="px-4 py-3">Items & Amount</th>
              <th className="px-4 py-3">Prescription</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Manage</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {orders.map((o) => (
              <tr key={o._id}>
                <td className="px-4 py-3 font-mono text-xs">{o.orderCode}</td>
                <td className="px-4 py-3 text-xs">
                  <div className="font-semibold">{o.patientId?.fullName}</div>
                  <div className="text-slate-500">{o.shippingAddress}</div>
                </td>
                <td className="px-4 py-3 text-xs">
                  <div>{o.items.map((i) => `${i.name} x${i.quantity}`).join(', ')}</div>
                  <div className="font-semibold text-slate-900">₹{o.totalAmount}</div>
                </td>
                <td className="px-4 py-3 text-xs space-y-1">
                  {o.requiresPrescription ? (
                    <>
                      <div>{o.prescriptionVerified ? 'Verified ✓' : 'Verification Pending'}</div>
                      {o.prescriptionFileKey && (
                        <button onClick={() => downloadRxFile(o.prescriptionFileKey)} className="text-teal-700 hover:underline">
                          Inspect Rx File
                        </button>
                      )}
                      {!o.prescriptionVerified && (
                        <button
                          onClick={() => updateOrder(o._id, { prescriptionVerified: true })}
                          className="ml-2 inline-flex items-center gap-1 rounded bg-teal-600 px-2 py-0.5 text-white"
                        >
                          <CheckCircle className="h-3 w-3" /> Verify Rx
                        </button>
                      )}
                    </>
                  ) : (
                    <span className="text-slate-400">Not Required</span>
                  )}
                </td>
                <td className="px-4 py-3"><StatusBadge status={o.status} /></td>
                <td className="px-4 py-3 text-right">
                  <select
                    value={o.status}
                    onChange={(e) => updateOrder(o._id, { status: e.target.value })}
                    className="input-field inline-block w-36 py-1 text-xs"
                  >
                    <option value="pending">Pending</option>
                    <option value="verified">Verified</option>
                    <option value="processing">Processing</option>
                    <option value="shipped">Shipped</option>
                    <option value="delivered">Delivered</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Add Medicine">
        <form onSubmit={addMedicine} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <input required placeholder="Medicine Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-field" />
            <input placeholder="Brand" value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} className="input-field" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <input placeholder="Composition" value={form.composition} onChange={(e) => setForm({ ...form, composition: e.target.value })} className="input-field" />
            <input placeholder="Strength (e.g. 500mg)" value={form.strength} onChange={(e) => setForm({ ...form, strength: e.target.value })} className="input-field" />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <input type="number" required placeholder="Price (₹)" value={form.price} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} className="input-field" />
            <input type="number" required placeholder="Stock" value={form.stockQuantity} onChange={(e) => setForm({ ...form, stockQuantity: Number(e.target.value) })} className="input-field" />
            <input type="date" required value={form.expiryDate} onChange={(e) => setForm({ ...form, expiryDate: e.target.value })} className="input-field" />
          </div>
          <input placeholder="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="input-field" />
          <label className="flex items-center gap-2 text-xs text-slate-700">
            <input type="checkbox" checked={form.requiresPrescription} onChange={(e) => setForm({ ...form, requiresPrescription: e.target.checked })} />
            Requires Doctor Prescription
          </label>
          <button type="submit" className="btn-primary w-full">Save Medicine</button>
        </form>
      </Modal>
    </div>
  );
}

