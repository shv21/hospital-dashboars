import { useEffect, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import { useToast } from '../../components/common/ToastProvider';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export default function AdminPaymentsPage() {
  const toast = useToast();
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');

  const loadPayments = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/payments/history', {
        params: { status: statusFilter || undefined },
      });
      setPayments(data.payments || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPayments();
  }, [statusFilter]);

  const handleRefund = async (id) => {
    try {
      await api.post(`/payments/${id}/refund`, { reason: 'Admin issued refund' });
      toast.success('Refund processed');
      loadPayments();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const sumBy = (st) => payments.filter((p) => p.status === st).reduce((s, p) => s + (p.amount || 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Payments & Financial Management</h1>
          <p className="text-sm text-slate-500">Razorpay test transactions, refunds, and service-wise revenue records.</p>
        </div>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="input-field w-44">
          <option value="">All Statuses</option>
          <option value="paid">Paid</option>
          <option value="pending">Pending</option>
          <option value="failed">Failed</option>
          <option value="refunded">Refunded</option>
        </select>
      </div>

      <div className="grid gap-4 sm:grid-cols-4">
        <div className="card-surface p-4"><div className="text-xs text-slate-500">Total Transactions</div><div className="mt-1 text-xl font-bold">{payments.length}</div></div>
        <div className="card-surface p-4"><div className="text-xs text-slate-500">Successful Revenue</div><div className="mt-1 text-xl font-bold text-emerald-700">₹{sumBy('paid')}</div></div>
        <div className="card-surface p-4"><div className="text-xs text-slate-500">Pending</div><div className="mt-1 text-xl font-bold text-amber-700">₹{sumBy('pending')}</div></div>
        <div className="card-surface p-4"><div className="text-xs text-slate-500">Refunded</div><div className="mt-1 text-xl font-bold text-slate-700">₹{sumBy('refunded')}</div></div>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="card-surface overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Txn Code</th>
                <th className="px-4 py-3">Patient</th>
                <th className="px-4 py-3">Service</th>
                <th className="px-4 py-3">Provider</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {payments.map((p) => (
                <tr key={p._id}>
                  <td className="px-4 py-3 font-mono text-xs">{p.transactionCode}</td>
                  <td className="px-4 py-3 text-xs">{p.patientId?.fullName}</td>
                  <td className="px-4 py-3 text-xs capitalize">{p.entityType.replace(/_/g, ' ')}</td>
                  <td className="px-4 py-3 text-xs">{p.provider}</td>
                  <td className="px-4 py-3 font-semibold">₹{p.amount}</td>
                  <td className="px-4 py-3"><StatusBadge status={p.status} /></td>
                  <td className="px-4 py-3 text-right">
                    {p.status === 'paid' && (
                      <button onClick={() => handleRefund(p._id)} className="inline-flex items-center gap-1 rounded border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100">
                        <RotateCcw className="h-3.5 w-3.5" /> Refund
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

