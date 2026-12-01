import { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import { useToast } from '../../components/common/ToastProvider';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export default function DoctorProfilePage() {
  const toast = useToast();
  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/doctors/me/profile')
      .then((res) => setDoctor(res.data.doctor))
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading || !doctor) return <LoadingSpinner />;

  const toggleMode = (mode) => {
    const has = doctor.consultationModes?.includes(mode);
    setDoctor({
      ...doctor,
      consultationModes: has
        ? doctor.consultationModes.filter((m) => m !== mode)
        : [...(doctor.consultationModes || []), mode],
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.patch(`/doctors/${doctor._id}`, {
        fullName: doctor.fullName,
        specialization: doctor.specialization,
        qualifications: doctor.qualifications,
        experienceYears: Number(doctor.experienceYears),
        bio: doctor.bio,
        consultationFee: Number(doctor.consultationFee),
        consultationModes: doctor.consultationModes,
      });
      setDoctor(data.doctor);
      toast.success(
        data.doctor.pendingFeeApproval
          ? 'Profile updated; fee change submitted for Admin approval'
          : 'Doctor profile updated'
      );
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Doctor Profile</h1>
        <p className="text-sm text-slate-500">Keep your qualifications, modes, and bio updated. Fee updates require admin approval.</p>
      </div>

      <form onSubmit={handleSave} className="card-surface p-6 space-y-4">
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">Full Name</label>
          <input value={doctor.fullName} onChange={(e) => setDoctor({ ...doctor, fullName: e.target.value })} className="input-field" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Specialization</label>
            <input value={doctor.specialization} onChange={(e) => setDoctor({ ...doctor, specialization: e.target.value })} className="input-field" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Qualifications</label>
            <input value={doctor.qualifications} onChange={(e) => setDoctor({ ...doctor, qualifications: e.target.value })} className="input-field" />
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Experience (Years)</label>
            <input type="number" value={doctor.experienceYears} onChange={(e) => setDoctor({ ...doctor, experienceYears: e.target.value })} className="input-field" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Consultation Fee (₹)</label>
            <input type="number" value={doctor.consultationFee} onChange={(e) => setDoctor({ ...doctor, consultationFee: e.target.value })} className="input-field" />
            {doctor.pendingFeeApproval !== null && doctor.pendingFeeApproval !== undefined && (
              <p className="mt-1 text-xs text-amber-700">Pending admin approval: ₹{doctor.pendingFeeApproval}</p>
            )}
          </div>
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">Consultation Modes</label>
          <div className="flex gap-3">
            {['video', 'audio', 'in_clinic'].map((m) => (
              <label key={m} className="flex items-center gap-1.5 text-xs capitalize">
                <input type="checkbox" checked={doctor.consultationModes?.includes(m)} onChange={() => toggleMode(m)} />
                {m.replace(/_/g, ' ')}
              </label>
            ))}
          </div>
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">Clinical Bio</label>
          <textarea rows={3} value={doctor.bio || ''} onChange={(e) => setDoctor({ ...doctor, bio: e.target.value })} className="input-field" />
        </div>
        <button type="submit" className="btn-primary">
          <Save className="h-4 w-4" /> Update Profile
        </button>
      </form>
    </div>
  );
}

