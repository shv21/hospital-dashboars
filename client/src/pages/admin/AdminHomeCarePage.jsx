import { useEffect, useState } from 'react';
import api, { getErrorMessage } from '../../services/api';
import { useToast } from '../../components/common/ToastProvider';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export default function AdminHomeCarePage() {
  const toast = useToast();
  const [requests, setRequests] = useState([]);
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    try {
      const [hRes, sRes] = await Promise.all([
        api.get('/home-care'),
        api.get('/admin/staff').catch(() => ({ data: { users: [] } })),
      ]);
      setRequests(hRes.data.requests || []);
      setStaff((sRes.data.users || []).filter((u) => u.role === 'homecare_staff' || u.role === 'admin'));
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const updateReq = async (id, patch) => {
    try {
      await api.patch(`/home-care/${id}`, patch);
      toast.success('Home care request updated');
      loadData();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Home Care Management</h1>
        <p className="text-sm text-slate-500">Assign nursing staff, monitor visit dates, and track booking & payment status.</p>
      </div>

      <div className="card-surface overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Request</th>
              <th className="px-4 py-3">Patient & Address</th>
              <th className="px-4 py-3">Service & Schedule</th>
              <th className="px-4 py-3">Assigned Staff</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Payment</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {requests.map((r) => (
              <tr key={r._id}>
                <td className="px-4 py-3 font-mono text-xs">{r.requestCode}</td>
                <td className="px-4 py-3 text-xs">
                  <div className="font-semibold text-slate-900">{r.patientId?.fullName}</div>
                  <div className="text-slate-500">{r.address}</div>
                </td>
                <td className="px-4 py-3 text-xs">
                  <div className="font-medium">{r.serviceType}</div>
                  <div className="text-slate-500">{r.requiredDate} • {r.preferredTime}</div>
                </td>
                <td className="px-4 py-3">
                  <select
                    value={r.assignedStaffId?._id || ''}
                    onChange={(e) => updateReq(r._id, { assignedStaffId: e.target.value })}
                    className="input-field w-44 py-1 text-xs"
                  >
                    <option value="">Unassigned</option>
                    {staff.map((s) => (
                      <option key={s._id} value={s._id}>{s.fullName}</option>
                    ))}
                  </select>
                </td>
                <td className="px-4 py-3">
                  <select
                    value={r.status}
                    onChange={(e) => updateReq(r._id, { status: e.target.value })}
                    className="input-field w-36 py-1 text-xs"
                  >
                    <option value="pending">Pending</option>
                    <option value="assigned">Assigned</option>
                    <option value="in_progress">In Progress</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </td>
                <td className="px-4 py-3">
                  <StatusBadge status={r.paymentStatus} />
                  <div className="text-xs text-slate-500 mt-0.5">₹{r.feeAmount}</div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

