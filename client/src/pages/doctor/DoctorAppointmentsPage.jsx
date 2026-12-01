import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Video, X, CalendarClock } from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import { useToast } from '../../components/common/ToastProvider';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Modal from '../../components/common/Modal';

export default function DoctorAppointmentsPage() {
  const toast = useToast();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [rescheduleTarget, setRescheduleTarget] = useState(null);
  const [rescheduleForm, setRescheduleForm] = useState({ date: '', timeSlot: '' });

  const loadAppointments = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/appointments');
      setAppointments(data.appointments || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAppointments();
  }, []);

  const updateApt = async (id, patch) => {
    try {
      await api.patch(`/appointments/${id}`, patch);
      toast.success('Appointment updated');
      loadAppointments();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const submitReschedule = async (e) => {
    e.preventDefault();
    await updateApt(rescheduleTarget._id, { ...rescheduleForm, status: 'rescheduled' });
    setRescheduleTarget(null);
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">My Appointments</h1>
        <p className="text-sm text-slate-500">Accept, reject, reschedule, or start online consultations.</p>
      </div>

      <div className="card-surface overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Code</th>
              <th className="px-4 py-3">Patient</th>
              <th className="px-4 py-3">Schedule</th>
              <th className="px-4 py-3">Reason</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {appointments.map((a) => (
              <tr key={a._id}>
                <td className="px-4 py-3 font-mono text-xs">{a.appointmentCode}</td>
                <td className="px-4 py-3">
                  <div className="font-semibold text-slate-900">{a.patientId?.fullName}</div>
                  <div className="text-xs text-slate-500">{a.patientId?.phone}</div>
                </td>
                <td className="px-4 py-3 text-xs">
                  <div>{a.date} • {a.timeSlot}</div>
                  <div className="capitalize text-slate-500">{a.consultationType}</div>
                </td>
                <td className="px-4 py-3 text-xs text-slate-600 max-w-xs">{a.reason}</td>
                <td className="px-4 py-3"><StatusBadge status={a.status} /></td>
                <td className="px-4 py-3 text-right space-x-1.5">
                  {a.status === 'pending' && (
                    <>
                      <button onClick={() => updateApt(a._id, { status: 'confirmed' })} className="inline-flex items-center gap-1 rounded bg-teal-600 px-2.5 py-1 text-xs font-medium text-white">
                        <Check className="h-3.5 w-3.5" /> Accept
                      </button>
                      <button onClick={() => updateApt(a._id, { status: 'cancelled' })} className="inline-flex items-center gap-1 rounded border border-rose-200 px-2.5 py-1 text-xs text-rose-700">
                        <X className="h-3.5 w-3.5" /> Reject
                      </button>
                    </>
                  )}
                  {['confirmed', 'rescheduled'].includes(a.status) && (
                    <>
                      <Link to={`/doctor/consultation/${a._id}`} className="inline-flex items-center gap-1 rounded bg-blue-600 px-2.5 py-1 text-xs font-medium text-white">
                        <Video className="h-3.5 w-3.5" /> Consult
                      </Link>
                      <button
                        onClick={() => {
                          setRescheduleTarget(a);
                          setRescheduleForm({ date: a.date, timeSlot: a.timeSlot });
                        }}
                        className="inline-flex items-center gap-1 rounded border border-slate-200 px-2 py-1 text-xs text-slate-700"
                      >
                        <CalendarClock className="h-3.5 w-3.5" /> Reschedule
                      </button>
                      <button onClick={() => updateApt(a._id, { status: 'completed' })} className="inline-flex items-center rounded border border-emerald-200 bg-emerald-50 px-2 py-1 text-xs text-emerald-700">
                        Complete
                      </button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal isOpen={Boolean(rescheduleTarget)} onClose={() => setRescheduleTarget(null)} title="Reschedule Appointment">
        <form onSubmit={submitReschedule} className="space-y-3">
          <input type="date" required value={rescheduleForm.date} onChange={(e) => setRescheduleForm({ ...rescheduleForm, date: e.target.value })} className="input-field" />
          <input type="time" required value={rescheduleForm.timeSlot} onChange={(e) => setRescheduleForm({ ...rescheduleForm, timeSlot: e.target.value })} className="input-field" />
          <button type="submit" className="btn-primary w-full">Save New Slot</button>
        </form>
      </Modal>
    </div>
  );
}

