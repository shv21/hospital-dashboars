import { useEffect, useState } from 'react';
import { Plus, Save, Trash2 } from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import { useToast } from '../../components/common/ToastProvider';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export default function DoctorAvailabilityPage() {
  const toast = useToast();
  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [newBlockedDate, setNewBlockedDate] = useState('');

  useEffect(() => {
    api
      .get('/doctors/me/profile')
      .then((res) => setDoctor(res.data.doctor))
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading || !doctor) return <LoadingSpinner />;

  const toggleDay = (day) => {
    const exists = doctor.availableDays.includes(day);
    setDoctor({
      ...doctor,
      availableDays: exists ? doctor.availableDays.filter((d) => d !== day) : [...doctor.availableDays, day],
    });
  };

  const addWindow = () => {
    setDoctor({
      ...doctor,
      timeSlots: [...(doctor.timeSlots || []), { start: '10:00', end: '13:00' }],
    });
  };

  const updateWindow = (idx, key, val) => {
    const copy = [...doctor.timeSlots];
    copy[idx] = { ...copy[idx], [key]: val };
    setDoctor({ ...doctor, timeSlots: copy });
  };

  const removeWindow = (idx) => {
    setDoctor({
      ...doctor,
      timeSlots: doctor.timeSlots.filter((_, i) => i !== idx),
    });
  };

  const addBlockedDate = () => {
    if (!newBlockedDate) return;
    if (!(doctor.blockedDates || []).includes(newBlockedDate)) {
      setDoctor({ ...doctor, blockedDates: [...(doctor.blockedDates || []), newBlockedDate] });
    }
    setNewBlockedDate('');
  };

  const saveAvailability = async () => {
    try {
      const { data } = await api.patch(`/doctors/${doctor._id}`, {
        availableDays: doctor.availableDays,
        timeSlots: doctor.timeSlots,
        slotDurationMinutes: Number(doctor.slotDurationMinutes),
        blockedDates: doctor.blockedDates,
      });
      setDoctor(data.doctor);
      toast.success('Availability schedule saved');
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Availability & Schedule Management</h1>
        <p className="text-sm text-slate-500">Configure working days, hours, slot durations, and unavailable dates.</p>
      </div>

      <div className="card-surface p-6 space-y-6">
        <div>
          <label className="block text-sm font-semibold text-slate-900 mb-2">Working Days</label>
          <div className="flex flex-wrap gap-2">
            {DAYS.map((day) => {
              const active = doctor.availableDays?.includes(day);
              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => toggleDay(day)}
                  className={`rounded-lg px-3.5 py-1.5 text-xs font-medium border ${
                    active ? 'bg-teal-600 text-white border-teal-600' : 'bg-white text-slate-700 border-slate-200'
                  }`}
                >
                  {day}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-900 mb-2">Appointment Duration (Minutes)</label>
          <select
            value={doctor.slotDurationMinutes || 30}
            onChange={(e) => setDoctor({ ...doctor, slotDurationMinutes: Number(e.target.value) })}
            className="input-field w-48"
          >
            <option value={15}>15 Minutes</option>
            <option value={20}>20 Minutes</option>
            <option value={30}>30 Minutes</option>
            <option value={45}>45 Minutes</option>
            <option value={60}>60 Minutes</option>
          </select>
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-sm font-semibold text-slate-900">Working Hours Windows</label>
            <button type="button" onClick={addWindow} className="btn-secondary py-1 px-3 text-xs">
              <Plus className="h-3.5 w-3.5" /> Add Window
            </button>
          </div>
          <div className="space-y-2">
            {(doctor.timeSlots || []).map((w, idx) => (
              <div key={idx} className="flex items-center gap-3">
                <input type="time" value={w.start} onChange={(e) => updateWindow(idx, 'start', e.target.value)} className="input-field w-36" />
                <span className="text-xs text-slate-500">to</span>
                <input type="time" value={w.end} onChange={(e) => updateWindow(idx, 'end', e.target.value)} className="input-field w-36" />
                <button type="button" onClick={() => removeWindow(idx)} className="text-rose-600 p-1.5 hover:bg-rose-50 rounded">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-900 mb-2">Block Unavailable Dates</label>
          <div className="flex gap-2">
            <input type="date" value={newBlockedDate} onChange={(e) => setNewBlockedDate(e.target.value)} className="input-field w-48" />
            <button type="button" onClick={addBlockedDate} className="btn-secondary">Block Date</button>
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            {(doctor.blockedDates || []).map((d) => (
              <span key={d} className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3 py-1 text-xs text-rose-700 border border-rose-200">
                {d}
                <button
                  type="button"
                  onClick={() => setDoctor({ ...doctor, blockedDates: doctor.blockedDates.filter((x) => x !== d) })}
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        </div>

        <button onClick={saveAvailability} className="btn-primary">
          <Save className="h-4 w-4" /> Save Availability
        </button>
      </div>
    </div>
  );
}

