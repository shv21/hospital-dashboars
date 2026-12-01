import { useEffect, useState } from 'react';
import { CreditCard, Minus, Plus, Search, ShoppingCart, Trash2 } from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../components/common/ToastProvider';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import PaymentModal from '../../components/payments/PaymentModal';

export default function PatientPharmacyPage() {
  const toast = useToast();
  const { items: cart, addItem, updateQty, removeItem, clearCart, subtotal, requiresPrescription } = useCart();

  const [medicines, setMedicines] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [rxFile, setRxFile] = useState(null);
  const [payOrder, setPayOrder] = useState(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [mRes, oRes] = await Promise.all([
        api.get('/medicines', { params: { search: search || undefined } }),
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
  }, []);

  const placeOrder = async (e) => {
    e.preventDefault();
    if (cart.length === 0) return toast.error('Cart is empty');
    if (requiresPrescription && !rxFile) {
      return toast.error('Please upload a valid doctor prescription for Rx-required medicines');
    }
    const fd = new FormData();
    fd.append('items', JSON.stringify(cart.map((c) => ({ medicineId: c._id, quantity: c.quantity }))));
    fd.append('shippingAddress', shippingAddress);
    if (rxFile) fd.append('prescription', rxFile);

    try {
      const { data } = await api.post('/orders', fd);
      toast.success(`Pharmacy order ${data.order.orderCode} placed`);
      clearCart();
      setRxFile(null);
      setPayOrder(data.order);
      loadData();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Pharmacy & Medicine Orders</h1>
          <p className="text-sm text-slate-500">Order authentic medicines. Rx-required items require prescription upload and pharmacist verification.</p>
        </div>
        <div className="flex gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && loadData()} placeholder="Search medicines..." className="input-field pl-9 w-56" />
          </div>
          <button onClick={loadData} className="btn-secondary">Search</button>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Medicine Catalog */}
          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-8">
            {medicines.map((m) => (
              <div key={m._id} className="card-surface p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-teal-700">{m.category}</span>
                    <div className="flex gap-1">
                      {m.requiresPrescription && (
                        <span className="rounded bg-rose-50 px-2 py-0.5 text-rose-700 font-medium">Rx Required</span>
                      )}
                      {m.isDemoData && <span className="badge-demo">Demo</span>}
                    </div>
                  </div>
                  <h3 className="mt-2 font-semibold text-slate-900">{m.name} {m.strength}</h3>
                  <p className="text-xs text-slate-500">{m.brand} • {m.composition}</p>
                  <p className="mt-1 text-xs text-slate-600">{m.description}</p>
                </div>
                <div className="mt-4 flex items-center justify-between border-t pt-3">
                  <div>
                    <span className="font-bold text-slate-900">₹{m.price}</span>
                    <span className="ml-2 text-xs text-slate-400">Stock: {m.stockQuantity}</span>
                  </div>
                  <button
                    disabled={m.stockQuantity < 1}
                    onClick={() => {
                      addItem(m, 1);
                      toast.success(`Added ${m.name} to cart`);
                    }}
                    className="btn-primary py-1.5 px-3 text-xs"
                  >
                    Add to Cart
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Cart & Checkout */}
          <form onSubmit={placeOrder} className="card-surface p-5 space-y-4 h-fit lg:col-span-4">
            <div className="flex items-center gap-2 font-semibold text-slate-900">
              <ShoppingCart className="h-4 w-4 text-teal-600" />
              Cart ({cart.length} items)
            </div>
            {cart.length === 0 ? (
              <p className="text-xs text-slate-500 py-4">Add medicines to place an order.</p>
            ) : (
              <>
                <div className="space-y-2 max-h-56 overflow-y-auto">
                  {cart.map((c) => (
                    <div key={c._id} className="flex items-center justify-between rounded-lg border p-2.5 text-xs">
                      <div>
                        <div className="font-medium text-slate-900">{c.name}</div>
                        <div className="text-slate-500">₹{c.price} each</div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button type="button" onClick={() => updateQty(c._id, c.quantity - 1)} className="rounded border p-1"><Minus className="h-3 w-3" /></button>
                        <span className="w-5 text-center font-semibold">{c.quantity}</span>
                        <button type="button" onClick={() => updateQty(c._id, c.quantity + 1)} className="rounded border p-1"><Plus className="h-3 w-3" /></button>
                        <button type="button" onClick={() => removeItem(c._id)} className="text-rose-600 p-1"><Trash2 className="h-3.5 w-3.5" /></button>
                      </div>
                    </div>
                  ))}
                </div>
                <textarea required rows={2} placeholder="Delivery Address *" value={shippingAddress} onChange={(e) => setShippingAddress(e.target.value)} className="input-field text-xs" />
                {requiresPrescription && (
                  <div>
                    <label className="mb-1 block text-xs font-medium text-rose-700">Upload Prescription (Mandatory for Rx items) *</label>
                    <input type="file" accept=".pdf,image/*" onChange={(e) => setRxFile(e.target.files?.[0] || null)} className="input-field text-xs" />
                  </div>
                )}
                <div className="flex justify-between border-t pt-3 text-sm font-bold">
                  <span>Subtotal</span>
                  <span>₹{subtotal}</span>
                </div>
                <button type="submit" className="btn-primary w-full">Place Pharmacy Order</button>
              </>
            )}
          </form>
        </div>
      )}

      {/* Previous Orders */}
      <div className="card-surface overflow-x-auto">
        <div className="border-b px-5 py-3 font-semibold text-slate-900">My Pharmacy Orders</div>
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Order</th>
              <th className="px-4 py-3">Items</th>
              <th className="px-4 py-3">Amount</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Payment</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {orders.map((o) => (
              <tr key={o._id}>
                <td className="px-4 py-3 font-mono text-xs">{o.orderCode}</td>
                <td className="px-4 py-3 text-xs">{o.items.map((i) => `${i.name} x${i.quantity}`).join(', ')}</td>
                <td className="px-4 py-3 font-semibold">₹{o.totalAmount}</td>
                <td className="px-4 py-3"><StatusBadge status={o.status} /></td>
                <td className="px-4 py-3 text-right">
                  {o.paymentStatus === 'pending' ? (
                    <button onClick={() => setPayOrder(o)} className="btn-secondary py-1 px-2.5 text-xs">
                      <CreditCard className="h-3.5 w-3.5" /> Pay
                    </button>
                  ) : (
                    <StatusBadge status={o.paymentStatus} />
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {payOrder && (
        <PaymentModal
          isOpen={Boolean(payOrder)}
          onClose={() => setPayOrder(null)}
          entityType="pharmacy_order"
          entityId={payOrder._id}
          amount={payOrder.totalAmount}
          title={`Pharmacy Order ${payOrder.orderCode}`}
          onSuccess={loadData}
        />
      )}
    </div>
  );
}

