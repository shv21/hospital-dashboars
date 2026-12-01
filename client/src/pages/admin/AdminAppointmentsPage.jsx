import { useEffect, useState } from 'react';
import { CalendarClock, Check, X } from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import { useToast } from '../../components/common/ToastProvider';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Modal from '../../components/common/Modal';

export default function AdminAppointmentsPage() {
  const toast = useToast();
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [rescheduleModal, setRescheduleModal] = useState(null);
  const [rescheduleData, setRescheduleData] = useState({ date: '', timeSlot: '', doctorId: '' });

  const loadData = async () => {
    setLoading(true);
    try {
      const [aptRes, docRes] = await Promise.all([
        api.get('/appointments', { params: { status: statusFilter || undefined } }),
        api.get('/doctors'),
      ]);
      setAppointments(aptRes.data.appointments || []);
      setDoctors(docRes.data.doctors || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [statusFilter]);

  const updateStatus = async (id, status) => {
    try {
      await api.patch(`/appointments/${id}`, { status });
      toast.success(`Appointment marked ${status}`);
      loadData();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const openReschedule = (apt) => {
    setRescheduleModal(apt);
    setRescheduleData({
      date: apt.date,
      timeSlot: apt.timeSlot,
      doctorId: apt.doctorId?._id || '',
    });
  };

  const submitReschedule = async (e) => {
    e.preventDefault();
    try {
      await api.patch(`/appointments/${rescheduleModal._id}`, {
        ...rescheduleData,
        status: 'rescheduled',
      });
      toast.success('Appointment rescheduled / reassigned');
      setRescheduleModal(null);
      loadData();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Appointment Management</h1>
          <p className="text-sm text-slate-500">Approve, reject, reschedule, assign doctors, and monitor payment statuses.</p>
        </div>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="input-field w-48">
          <option value="">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
          <option value="completed">Completed</option>
          <option value="rescheduled">Rescheduled</option>
          <option value="cancelled">Cancelled</option>
          <option value="no_show">No-show</option>
        </select>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="card-surface overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Booking ID</th>
                <th className="px-4 py-3">Patient</th>
                <th className="px-4 py-3">Doctor</th>
                <th className="px-4 py-3">Schedule</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Payment</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {appointments.map((apt) => (
                <tr key={apt._id} className="hover:bg-slate-50/60">
                  <td className="px-4 py-3 font-mono text-xs font-semibold text-slate-800">{apt.appointmentCode}</td>
                  <td className="px-4 py-3">
                    <div className="font-medium text-slate-900">{apt.patientId?.fullName}</div>
                    <div className="text-xs text-slate-500">{apt.patientId?.phone}</div>
                  </td>
                  <td className="px-4 py-3 text-xs">
                    <div className="font-medium text-slate-800">{apt.doctorId?.fullName}</div>
                    <div className="text-slate-500 capitalize">{apt.consultationType}</div>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-700">
                    <div>{apt.date}</div>
                    <div className="font-medium">{apt.timeSlot}</div>
                  </td>
                  <td className="px-4 py-3"><StatusBadge status={apt.status} /></td>
                  <td className="px-4 py-3">
                    <StatusBadge status={apt.paymentStatus} />
                    <div className="text-xs text-slate-500 mt-0.5">₹{apt.feeAmount}</div>
                  </td>
                  <td className="px-4 py-3 text-right space-x-1.5">
                    {apt.status === 'pending' && (
                      <button onClick={() => updateStatus(apt._id, 'confirmed')} className="inline-flex items-center gap-1 rounded bg-teal-600 px-2 py-1 text-xs font-medium text-white hover:bg-teal-700">
                        <Check className="h-3.5 w-3.5" /> Approve
                      </button>
                    )}
                    {['pending', 'confirmed', 'rescheduled'].includes(apt.status) && (
                      <>
                        <button onClick={() => openReschedule(apt)} className="inline-flex items-center gap-1 rounded border border-slate-200 px-2 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100">
                          <CalendarClock className="h-3.5 w-3.5" /> Reschedule
                        </button>
                        <button onClick={() => updateStatus(apt._id, 'cancelled')} className="inline-flex items-center gap-1 rounded border border-rose-200 px-2 py-1 text-xs font-medium text-rose-700 hover:bg-rose-50">
                          <X className="h-3.5 w-3.5" /> Cancel
                        </button>
                      </>
                    )}
                    {apt.status === 'confirmed' && (
                      <button onClick={() => updateStatus(apt._id, 'no_show')} className="inline-flex items-center rounded border border-slate-200 px-2 py-1 text-xs text-slate-600 hover:bg-slate-100">
                        No-show
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal isOpen={Boolean(rescheduleModal)} onClose={() => setRescheduleModal(null)} title="Reschedule / Reassign Appointment">
        <form onSubmit={submitReschedule} className="space-y-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Assign Doctor</label>
            <select value={rescheduleData.doctorId} onChange={(e) => setRescheduleData({ ...rescheduleData, doctorId: e.target.value })} className="input-field">
              {doctors.map((d) => (
                <option key={d._id} value={d._id}>{d.fullName} ({d.specialization})</option>
              ))}
            </select>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">New Date</label>
              <input type="date" required value={rescheduleData.date} onChange={(e) => setRescheduleData({ ...rescheduleData, date: e.target.value })} className="input-field" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">New Time Slot (HH:mm)</label>
              <input type="time" required value={rescheduleData.timeSlot} onChange={(e) => setRescheduleData({ ...rescheduleData, timeSlot: e.target.value })} className="input-field" />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-3">
            <button type="button" onClick={() => setRescheduleModal(null)} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary">Confirm Reschedule</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

