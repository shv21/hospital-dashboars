import { useEffect, useState } from 'react';
import { Lock, Save, Trash2 } from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../components/common/ToastProvider';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export default function PatientProfilePage() {
  const { refreshUser } = useAuth();
  const toast = useToast();
  const [patient, setPatient] = useState(null);
  const [loading, setLoading] = useState(true);
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '' });

  useEffect(() => {
    api
      .get('/patients/me')
      .then((res) => setPatient(res.data.patient))
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading || !patient) return <LoadingSpinner />;

  const saveProfile = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.patch('/patients/me', patient);
      setPatient(data.patient);
      await refreshUser();
      toast.success('Profile and privacy preferences updated');
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    try {
      await api.post('/auth/change-password', passwords);
      toast.success('Password changed successfully');
      setPasswords({ currentPassword: '', newPassword: '' });
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const requestDeletion = async () => {
    try {
      await api.post('/patients/me/request-deletion');
      toast.info('Account deletion request recorded under DPDP Act compliance.');
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Profile & DPDP Privacy Settings</h1>
        <p className="text-sm text-slate-500">Manage personal details, emergency contacts, notification preferences, and consent.</p>
      </div>

      <form onSubmit={saveProfile} className="card-surface p-6 space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Full Name</label>
            <input value={patient.fullName} onChange={(e) => setPatient({ ...patient, fullName: e.target.value })} className="input-field" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Phone</label>
            <input value={patient.phone} onChange={(e) => setPatient({ ...patient, phone: e.target.value })} className="input-field" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Blood Group</label>
            <input value={patient.bloodGroup || ''} onChange={(e) => setPatient({ ...patient, bloodGroup: e.target.value })} className="input-field" placeholder="e.g. O+" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Emergency Contact Name & Phone</label>
            <input
              value={patient.emergencyContact?.phone || ''}
              onChange={(e) =>
                setPatient({
                  ...patient,
                  emergencyContact: { ...patient.emergencyContact, phone: e.target.value },
                })
              }
              className="input-field"
              placeholder="+91-XXXXXXXXXX"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">Medical History Summary</label>
          <textarea
            rows={3}
            value={patient.medicalHistorySummary || ''}
            onChange={(e) => setPatient({ ...patient, medicalHistorySummary: e.target.value })}
            className="input-field"
          />
        </div>

        <div className="space-y-2 rounded-lg border bg-slate-50 p-4 text-xs text-slate-700">
          <div className="font-semibold text-slate-900">Consent & Notification Preferences</div>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={patient.consentForDoctorAccess}
              onChange={(e) => setPatient({ ...patient, consentForDoctorAccess: e.target.checked })}
            />
            Allow assigned doctors to view my medical history during consultations (DPDP Consent)
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={patient.notificationPreferences?.email}
              onChange={(e) =>
                setPatient({
                  ...patient,
                  notificationPreferences: { ...patient.notificationPreferences, email: e.target.checked },
                })
              }
            />
            Email Notifications
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={patient.notificationPreferences?.sms}
              onChange={(e) =>
                setPatient({
                  ...patient,
                  notificationPreferences: { ...patient.notificationPreferences, sms: e.target.checked },
                })
              }
            />
            SMS / WhatsApp Alerts
          </label>
        </div>

        <button type="submit" className="btn-primary">
          <Save className="h-4 w-4" /> Save Profile
        </button>
      </form>

      <form onSubmit={changePassword} className="card-surface p-6 space-y-3">
        <div className="flex items-center gap-2 font-semibold text-slate-900 text-sm">
          <Lock className="h-4 w-4 text-teal-600" /> Change Password
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <input type="password" required placeholder="Current Password" value={passwords.currentPassword} onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })} className="input-field" />
          <input type="password" required minLength={8} placeholder="New Password (min 8 chars)" value={passwords.newPassword} onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })} className="input-field" />
        </div>
        <button type="submit" className="btn-secondary">Update Password</button>
      </form>

      <div className="card-surface border-rose-200 p-6 flex items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-semibold text-rose-800">Request Account Deletion (DPDP Act Right to Erasure)</h3>
          <p className="text-xs text-slate-500">Submit a formal deletion request to the platform administrator.</p>
        </div>
        <button type="button" onClick={requestDeletion} className="inline-flex items-center gap-1.5 rounded-lg border border-rose-300 px-3 py-2 text-xs font-medium text-rose-700 hover:bg-rose-50">
          <Trash2 className="h-3.5 w-3.5" /> Request Deletion
        </button>
      </div>
    </div>
  );
}

