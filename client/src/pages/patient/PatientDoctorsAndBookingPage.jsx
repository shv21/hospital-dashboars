import { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Calendar, CheckCircle2, Search, Stethoscope } from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../components/common/ToastProvider';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Modal from '../../components/common/Modal';
import PaymentModal from '../../components/payments/PaymentModal';

export default function PatientDoctorsAndBookingPage() {
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [specialization, setSpecialization] = useState('');
  const [maxFee, setMaxFee] = useState('');

  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [consultationType, setConsultationType] = useState('video');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [slots, setSlots] = useState([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState('');
  const [reason, setReason] = useState('');
  const [bookingResult, setBookingResult] = useState(null);
  const [payModal, setPayModal] = useState(false);

  const loadDoctors = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/doctors', {
        params: {
          search: search || undefined,
          specialization: specialization || undefined,
          maxFee: maxFee || undefined,
        },
      });
      setDoctors(data.doctors || []);
      const preselectId = searchParams.get('doctorId');
      if (preselectId && !selectedDoctor) {
        const match = (data.doctors || []).find((d) => d._id === preselectId);
        if (match) setSelectedDoctor(match);
      }
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDoctors();
  }, [specialization]);

  useEffect(() => {
    if (!selectedDoctor || !date) return;
    setSlotsLoading(true);
    setSelectedSlot('');
    api
      .get(`/doctors/${selectedDoctor._id}`, { params: { date } })
      .then((res) => setSlots(res.data.slots || []))
      .catch(() => setSlots([]))
      .finally(() => setSlotsLoading(false));
  }, [selectedDoctor?._id, date]);

  const submitBooking = async (e) => {
    e.preventDefault();
    if (!selectedSlot) return toast.error('Please select an available time slot');
    try {
      const { data } = await api.post('/appointments', {
        doctorId: selectedDoctor._id,
        consultationType,
        date,
        timeSlot: selectedSlot,
        reason,
      });
      setBookingResult(data.appointment);
      toast.success(`Appointment ${data.appointment.appointmentCode} created!`);
      if (data.appointment.feeAmount > 0) {
        setPayModal(true);
      }
    } catch (err) {
      toast.error(getErrorMessage(err, 'Unable to book appointment'));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Find a Doctor & Book Appointment</h1>
        <p className="text-sm text-slate-500">
          Browse verified doctors, inspect real slot availability, and complete your booking.
        </p>
      </div>

      {/* Filters */}
      <div className="card-surface p-4 grid gap-3 sm:grid-cols-4">
        <div className="relative sm:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && loadDoctors()}
            placeholder="Search doctor name or specialty..."
            className="input-field pl-9"
          />
        </div>
        <select value={specialization} onChange={(e) => setSpecialization(e.target.value)} className="input-field">
          <option value="">All Specializations</option>
          <option value="Dermatology">Dermatology</option>
          <option value="Orthopedics">Orthopedics</option>
          <option value="Community">Community & Preventive Health</option>
        </select>
        <div className="flex gap-2">
          <input
            type="number"
            value={maxFee}
            onChange={(e) => setMaxFee(e.target.value)}
            placeholder="Max Fee ₹"
            className="input-field"
          />
          <button onClick={loadDoctors} className="btn-primary shrink-0">Go</button>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {doctors.map((doc) => (
            <div key={doc._id} className="card-surface flex flex-col justify-between p-5">
              <div>
                <div className="flex items-start justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                    <Stethoscope className="h-6 w-6" />
                  </div>
                  {doc.isDemoData ? <span className="badge-demo">Demo Schedule/Fee</span> : <span className="badge-verified">Verified</span>}
                </div>
                <h2 className="mt-3 text-lg font-semibold text-slate-900">{doc.fullName}</h2>
                <p className="text-sm font-medium text-teal-700">{doc.specialization}</p>
                <p className="text-xs text-slate-500">{doc.qualifications}</p>
                <div className="mt-3 flex justify-between border-t pt-3 text-xs text-slate-600">
                  <span>Fee: <strong className="text-slate-900">₹{doc.consultationFee}</strong></span>
                  <span>{(doc.availableDays || []).join(', ')}</span>
                </div>
              </div>
              <button
                onClick={() => {
                  setSelectedDoctor(doc);
                  setConsultationType(doc.consultationModes?.[0] || 'video');
                  setBookingResult(null);
                }}
                className="btn-primary mt-4 w-full"
              >
                <Calendar className="h-4 w-4" /> Book Appointment
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Booking Flow Modal */}
      <Modal
        isOpen={Boolean(selectedDoctor)}
        onClose={() => setSelectedDoctor(null)}
        title={`Book Appointment • ${selectedDoctor?.fullName || ''}`}
        maxWidth="max-w-xl"
      >
        {bookingResult && !payModal ? (
          <div className="space-y-4 text-center py-4">
            <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
            <h3 className="text-lg font-bold text-slate-900">Booking Confirmed!</h3>
            <p className="text-sm text-slate-600">
              Appointment ID: <strong className="font-mono">{bookingResult.appointmentCode}</strong>
            </p>
            <p className="text-xs text-slate-500">
              {bookingResult.date} at {bookingResult.timeSlot} ({bookingResult.consultationType})
            </p>
            <div className="flex justify-center gap-3 pt-2">
              <button onClick={() => setSelectedDoctor(null)} className="btn-secondary">Close</button>
              <button onClick={() => navigate('/patient/consultations')} className="btn-primary">View My Consultations</button>
            </div>
          </div>
        ) : (
          <form onSubmit={submitBooking} className="space-y-4">
            <div className="rounded-lg bg-slate-50 p-3 text-xs text-slate-600 border">
              Patient: <strong>{user?.fullName}</strong> ({user?.email}) • Consultation Fee: <strong>₹{selectedDoctor?.consultationFee}</strong>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">Consultation Type</label>
                <select value={consultationType} onChange={(e) => setConsultationType(e.target.value)} className="input-field">
                  {(selectedDoctor?.consultationModes || ['video', 'audio']).map((m) => (
                    <option key={m} value={m}>{m.replace(/_/g, ' ').toUpperCase()}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">Preferred Date</label>
                <input type="date" required min={new Date().toISOString().slice(0, 10)} value={date} onChange={(e) => setDate(e.target.value)} className="input-field" />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">Available Time Slots</label>
              {slotsLoading ? (
                <LoadingSpinner label="Checking slots..." />
              ) : slots.length === 0 ? (
                <p className="text-xs text-rose-600">No working slots available on this date. Please choose another date.</p>
              ) : (
                <div className="grid grid-cols-4 gap-2 max-h-40 overflow-y-auto">
                  {slots.map((s) => (
                    <button
                      key={s.time}
                      type="button"
                      disabled={!s.available}
                      onClick={() => setSelectedSlot(s.time)}
                      className={`rounded-lg border px-2 py-1.5 text-xs font-medium ${
                        !s.available
                          ? 'bg-slate-100 text-slate-400 line-through cursor-not-allowed'
                          : selectedSlot === s.time
                            ? 'bg-teal-600 text-white border-teal-600'
                            : 'bg-white text-slate-700 hover:border-teal-400'
                      }`}
                    >
                      {s.time}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Reason for Consultation *</label>
              <textarea
                rows={3}
                required
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="input-field"
                placeholder="Briefly describe your symptoms or health concern..."
              />
            </div>

            <button type="submit" className="btn-primary w-full">
              Confirm Booking & Proceed to Payment
            </button>
          </form>
        )}
      </Modal>

      {bookingResult && (
        <PaymentModal
          isOpen={payModal}
          onClose={() => setPayModal(false)}
          entityType="appointment"
          entityId={bookingResult._id}
          amount={bookingResult.feeAmount}
          title={`Consultation with ${selectedDoctor?.fullName}`}
          onSuccess={() => loadDoctors()}
        />
      )}
    </div>
  );
}

