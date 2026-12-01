import { useEffect, useState } from 'react';
import { Download, Plus, Trash2 } from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import { useToast } from '../../components/common/ToastProvider';
import Modal from '../../components/common/Modal';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export default function DoctorPrescriptionsPage() {
  const toast = useToast();
  const [prescriptions, setPrescriptions] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  const [appointmentId, setAppointmentId] = useState('');
  const [diagnosis, setDiagnosis] = useState('');
  const [advice, setAdvice] = useState('');
  const [followUpDate, setFollowUpDate] = useState('');
  const [medications, setMedications] = useState([
    { name: '', dosage: '', frequency: '1-0-1 After Food', duration: '5 Days', instructions: '' },
  ]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [rxRes, aptRes] = await Promise.all([api.get('/prescriptions'), api.get('/appointments')]);
      setPrescriptions(rxRes.data.prescriptions || []);
      setAppointments(aptRes.data.appointments || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const addMedRow = () => {
    setMedications([...medications, { name: '', dosage: '', frequency: '1-0-1', duration: '5 Days', instructions: '' }]);
  };

  const updateMedRow = (idx, key, val) => {
    const next = [...medications];
    next[idx] = { ...next[idx], [key]: val };
    setMedications(next);
  };

  const createPrescription = async (e) => {
    e.preventDefault();
    try {
      await api.post('/prescriptions', { appointmentId, diagnosis, medications, advice, followUpDate });
      toast.success('Digital prescription issued and patient notified');
      setModalOpen(false);
      setDiagnosis('');
      setAdvice('');
      loadData();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const downloadPdf = async (rx) => {
    try {
      const res = await api.get(`/prescriptions/${rx._id}/pdf`, { responseType: 'blob' });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${rx.prescriptionCode}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      toast.error(getErrorMessage(err, 'PDF download failed'));
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Digital Prescriptions</h1>
          <p className="text-sm text-slate-500">Issue structured e-prescriptions and generate downloadable PDFs.</p>
        </div>
        <button onClick={() => setModalOpen(true)} className="btn-primary">
          <Plus className="h-4 w-4" /> Create Prescription
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {prescriptions.map((rx) => (
          <div key={rx._id} className="card-surface p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-semibold text-teal-700">{rx.prescriptionCode}</span>
              <button onClick={() => downloadPdf(rx)} className="btn-secondary py-1 px-2.5 text-xs">
                <Download className="h-3.5 w-3.5" /> PDF
              </button>
            </div>
            <div>
              <div className="font-semibold text-slate-900">{rx.patientId?.fullName}</div>
              <div className="text-xs text-slate-500">Diagnosis: {rx.diagnosis}</div>
            </div>
            <ul className="space-y-1 text-xs text-slate-700 border-t pt-2">
              {rx.medications.map((m, i) => (
                <li key={i}>• <strong>{m.name}</strong> ({m.dosage}) — {m.frequency} for {m.duration}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Create Digital Prescription" maxWidth="max-w-2xl">
        <form onSubmit={createPrescription} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Appointment *</label>
            <select required value={appointmentId} onChange={(e) => setAppointmentId(e.target.value)} className="input-field">
              <option value="">Select patient appointment...</option>
              {appointments.map((a) => (
                <option key={a._id} value={a._id}>
                  {a.appointmentCode} — {a.patientId?.fullName} ({a.date})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Diagnosis *</label>
            <input required value={diagnosis} onChange={(e) => setDiagnosis(e.target.value)} className="input-field" placeholder="Primary diagnosis / symptoms" />
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-semibold text-slate-700">Medications</label>
              <button type="button" onClick={addMedRow} className="text-xs font-semibold text-teal-700 hover:underline">
                + Add Medicine
              </button>
            </div>
            <div className="space-y-2">
              {medications.map((med, idx) => (
                <div key={idx} className="grid gap-2 sm:grid-cols-5 rounded-lg border p-2.5 bg-slate-50">
                  <input required placeholder="Medicine" value={med.name} onChange={(e) => updateMedRow(idx, 'name', e.target.value)} className="input-field text-xs" />
                  <input required placeholder="Dosage (e.g. 500mg)" value={med.dosage} onChange={(e) => updateMedRow(idx, 'dosage', e.target.value)} className="input-field text-xs" />
                  <input required placeholder="Frequency" value={med.frequency} onChange={(e) => updateMedRow(idx, 'frequency', e.target.value)} className="input-field text-xs" />
                  <input required placeholder="Duration" value={med.duration} onChange={(e) => updateMedRow(idx, 'duration', e.target.value)} className="input-field text-xs" />
                  <div className="flex gap-1">
                    <input placeholder="Instructions" value={med.instructions} onChange={(e) => updateMedRow(idx, 'instructions', e.target.value)} className="input-field text-xs" />
                    {medications.length > 1 && (
                      <button type="button" onClick={() => setMedications(medications.filter((_, i) => i !== idx))} className="text-rose-600 p-1">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <input placeholder="Clinical Advice" value={advice} onChange={(e) => setAdvice(e.target.value)} className="input-field" />
            <input type="date" value={followUpDate} onChange={(e) => setFollowUpDate(e.target.value)} className="input-field" />
          </div>

          <button type="submit" className="btn-primary w-full">Issue Prescription</button>
        </form>
      </Modal>
    </div>
  );
}

