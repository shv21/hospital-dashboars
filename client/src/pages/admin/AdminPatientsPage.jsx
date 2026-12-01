import { useEffect, useState } from 'react';
import { Eye, Search, ShieldAlert, UserCheck } from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import { useToast } from '../../components/common/ToastProvider';
import Modal from '../../components/common/Modal';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export default function AdminPatientsPage() {
  const toast = useToast();
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [detail, setDetail] = useState(null);

  const loadPatients = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/patients', { params: { search: search || undefined } });
      setPatients(data.patients || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPatients();
  }, []);

  const openPatientDetail = async (id) => {
    try {
      const { data } = await api.get(`/patients/${id}`);
      setDetail(data);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const toggleActive = async (patient) => {
    const next = !(patient.userId?.isActive ?? true);
    try {
      await api.patch(`/patients/${patient._id}/status`, { isActive: next });
      toast.success(`Patient account ${next ? 'activated' : 'deactivated'}`);
      loadPatients();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Patient Management</h1>
        <p className="text-sm text-slate-500">View registered patients, medical history, bookings, payments, and account status.</p>
      </div>

      <div className="card-surface p-4 flex gap-3">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && loadPatients()}
            placeholder="Search by name, email, or phone..."
            className="input-field pl-9"
          />
        </div>
        <button onClick={loadPatients} className="btn-secondary">Search</button>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="card-surface overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Patient</th>
                <th className="px-4 py-3">Contact</th>
                <th className="px-4 py-3">Gender / Blood</th>
                <th className="px-4 py-3">Account</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {patients.map((p) => {
                const active = p.userId?.isActive ?? true;
                return (
                  <tr key={p._id} className="hover:bg-slate-50/60">
                    <td className="px-4 py-3 font-semibold text-slate-900">{p.fullName}</td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      <div>{p.email}</div>
                      <div>{p.phone}</div>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600 capitalize">
                      {p.gender?.replace(/_/g, ' ')} {p.bloodGroup ? `• ${p.bloodGroup}` : ''}
                    </td>
                    <td className="px-4 py-3"><StatusBadge status={active ? 'active' : 'inactive'} /></td>
                    <td className="px-4 py-3 text-right space-x-2">
                      <button onClick={() => openPatientDetail(p._id)} className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100">
                        <Eye className="h-3.5 w-3.5" /> View Profile
                      </button>
                      <button onClick={() => toggleActive(p)} className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100">
                        {active ? <ShieldAlert className="h-3.5 w-3.5 text-rose-600" /> : <UserCheck className="h-3.5 w-3.5 text-teal-600" />}
                        {active ? 'Deactivate' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <Modal isOpen={Boolean(detail)} onClose={() => setDetail(null)} title={detail?.patient?.fullName || 'Patient Profile'} maxWidth="max-w-3xl">
        {detail && (
          <div className="space-y-5 text-sm">
            <div className="grid gap-3 sm:grid-cols-2 rounded-xl bg-slate-50 p-4 border border-slate-200">
              <div><span className="text-xs text-slate-500">Email:</span> <div className="font-medium">{detail.patient.email}</div></div>
              <div><span className="text-xs text-slate-500">Phone:</span> <div className="font-medium">{detail.patient.phone}</div></div>
              <div><span className="text-xs text-slate-500">Emergency Contact:</span> <div className="font-medium">{detail.patient.emergencyContact?.name || 'Not set'} ({detail.patient.emergencyContact?.phone || '-'})</div></div>
              <div><span className="text-xs text-slate-500">Medical Summary:</span> <div className="font-medium">{detail.patient.medicalHistorySummary || 'None recorded'}</div></div>
            </div>

            <div>
              <h4 className="font-semibold text-slate-900 mb-2">Appointments ({detail.appointments.length})</h4>
              <div className="space-y-1.5 max-h-40 overflow-y-auto">
                {detail.appointments.map((a) => (
                  <div key={a._id} className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-xs">
                    <span>{a.appointmentCode} • {a.doctorId?.fullName} • {a.date} {a.timeSlot}</span>
                    <StatusBadge status={a.status} />
                  </div>
                ))}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <h4 className="font-semibold text-slate-900 mb-2">Diagnostic Bookings ({detail.labBookings.length})</h4>
                {detail.labBookings.map((b) => (
                  <div key={b._id} className="flex justify-between text-xs border-b py-1.5">
                    <span>{b.testName}</span>
                    <StatusBadge status={b.status} />
                  </div>
                ))}
              </div>
              <div>
                <h4 className="font-semibold text-slate-900 mb-2">Payments ({detail.payments.length})</h4>
                {detail.payments.map((pay) => (
                  <div key={pay._id} className="flex justify-between text-xs border-b py-1.5">
                    <span>{pay.transactionCode} (₹{pay.amount})</span>
                    <StatusBadge status={pay.status} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

