import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CreditCard, Video, XCircle } from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import { useToast } from '../../components/common/ToastProvider';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import PaymentModal from '../../components/payments/PaymentModal';

export default function PatientConsultationsPage() {
  const toast = useToast();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [payTarget, setPayTarget] = useState(null);

  const loadData = async () => {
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
    loadData();
  }, []);

  const cancelApt = async (id) => {
    try {
      await api.delete(`/appointments/${id}`);
      toast.success('Appointment cancelled');
      loadData();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Online Consultations & Appointments</h1>
          <p className="text-sm text-slate-500">Join video/audio rooms, chat with your doctor, or complete pending payments.</p>
        </div>
        <Link to="/patient/book-appointment" className="btn-primary">Book New</Link>
      </div>

      <div className="space-y-3">
        {appointments.map((apt) => (
          <div key={apt._id} className="card-surface flex flex-wrap items-center justify-between gap-4 p-5">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs font-semibold text-teal-700">{apt.appointmentCode}</span>
                <StatusBadge status={apt.status} />
                <StatusBadge status={apt.paymentStatus} />
              </div>
              <h3 className="mt-1.5 text-base font-semibold text-slate-900">
                {apt.doctorId?.fullName} ({apt.doctorId?.specialization})
              </h3>
              <p className="text-xs text-slate-500">
                {apt.date} at {apt.timeSlot} • {apt.consultationType.toUpperCase()} • Fee: ₹{apt.feeAmount}
              </p>
              <p className="mt-1 text-xs text-slate-600">Reason: {apt.reason}</p>
            </div>

            <div className="flex flex-wrap gap-2">
              {apt.paymentStatus === 'pending' && apt.status !== 'cancelled' && (
                <button onClick={() => setPayTarget(apt)} className="btn-secondary py-1.5 text-xs">
                  <CreditCard className="h-3.5 w-3.5" /> Pay ₹{apt.feeAmount}
                </button>
              )}
              {['pending', 'confirmed', 'rescheduled'].includes(apt.status) && apt.consultationType !== 'in_clinic' && (
                <Link to={`/patient/consultation/${apt._id}`} className="btn-primary py-1.5 text-xs">
                  <Video className="h-3.5 w-3.5" /> Join Room
                </Link>
              )}
              {['pending', 'confirmed'].includes(apt.status) && (
                <button onClick={() => cancelApt(apt._id)} className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-50">
                  <XCircle className="h-3.5 w-3.5" /> Cancel
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {payTarget && (
        <PaymentModal
          isOpen={Boolean(payTarget)}
          onClose={() => setPayTarget(null)}
          entityType="appointment"
          entityId={payTarget._id}
          amount={payTarget.feeAmount}
          title={`Appointment ${payTarget.appointmentCode}`}
          onSuccess={loadData}
        />
      )}
    </div>
  );
}

