import { useEffect, useState } from 'react';
import { Eye } from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import { useToast } from '../../components/common/ToastProvider';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Modal from '../../components/common/Modal';
import StatusBadge from '../../components/common/StatusBadge';

export default function DoctorPatientsPage() {
  const toast = useToast();
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [detail, setDetail] = useState(null);

  useEffect(() => {
    api
      .get('/doctors/me/patients')
      .then((res) => setPatients(res.data.patients || []))
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  const openRecord = async (id) => {
    try {
      const { data } = await api.get(`/patients/${id}`);
      setDetail(data);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Assigned Patients</h1>
        <p className="text-sm text-slate-500">Review permitted medical history and previous consultations for your patients.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {patients.map((p) => (
          <div key={p._id} className="card-surface p-5 flex flex-col justify-between">
            <div>
              <h3 className="text-base font-semibold text-slate-900">{p.fullName}</h3>
              <p className="text-xs text-slate-500 capitalize">
                {p.gender?.replace(/_/g, ' ')} {p.bloodGroup ? `• ${p.bloodGroup}` : ''}
              </p>
              <p className="mt-2 text-xs text-slate-600 line-clamp-2">{p.medicalHistorySummary || 'No summary'}</p>
            </div>
            <button onClick={() => openRecord(p._id)} className="btn-secondary mt-4 w-full py-2 text-xs">
              <Eye className="h-3.5 w-3.5" /> View Permitted History
            </button>
          </div>
        ))}
      </div>

      <Modal isOpen={Boolean(detail)} onClose={() => setDetail(null)} title={detail?.patient?.fullName || 'Patient Record'} maxWidth="max-w-2xl">
        {detail && (
          <div className="space-y-4 text-sm">
            <div className="rounded-lg bg-slate-50 p-4 border text-xs space-y-1">
              <div><strong>Medical History:</strong> {detail.patient.medicalHistorySummary || 'None'}</div>
              <div><strong>Allergies:</strong> {(detail.patient.allergies || []).join(', ') || 'None'}</div>
              <div><strong>Chronic Conditions:</strong> {(detail.patient.chronicConditions || []).join(', ') || 'None'}</div>
            </div>
            <div>
              <h4 className="font-semibold text-slate-900 mb-2">Consultation History</h4>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {detail.appointments.map((a) => (
                  <div key={a._id} className="rounded border p-3 text-xs">
                    <div className="flex justify-between">
                      <span className="font-semibold">{a.date} • {a.timeSlot}</span>
                      <StatusBadge status={a.status} />
                    </div>
                    <div className="text-slate-600 mt-1">Reason: {a.reason}</div>
                    {a.consultationNotes && <div className="text-teal-700 mt-1">Notes: {a.consultationNotes}</div>}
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

