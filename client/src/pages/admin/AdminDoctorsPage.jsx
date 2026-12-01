import { useEffect, useState } from 'react';
import { Edit3, Plus, Search, UserX, Check } from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import { useToast } from '../../components/common/ToastProvider';
import Modal from '../../components/common/Modal';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const EMPTY_FORM = {
  fullName: '',
  email: '',
  phone: '',
  password: 'Password@123',
  specialization: '',
  qualifications: '',
  experienceYears: 1,
  consultationFee: 400,
  consultationModes: ['video', 'audio'],
  availableDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  accountStatus: 'active',
};

export default function AdminDoctorsPage() {
  const toast = useToast();
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const loadDoctors = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/doctors', {
        params: { search: search || undefined, status: statusFilter || undefined },
      });
      setDoctors(data.doctors || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDoctors();
  }, [statusFilter]);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (doc) => {
    setEditing(doc);
    setForm({
      fullName: doc.fullName,
      email: '',
      phone: '',
      specialization: doc.specialization,
      qualifications: doc.qualifications,
      experienceYears: doc.experienceYears || 0,
      consultationFee: doc.consultationFee,
      consultationModes: doc.consultationModes || ['video'],
      availableDays: doc.availableDays || [],
      accountStatus: doc.accountStatus,
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        await api.patch(`/doctors/${editing._id}`, form);
        toast.success('Doctor profile updated');
      } else {
        await api.post('/doctors', form);
        toast.success('Doctor added successfully');
      }
      setModalOpen(false);
      loadDoctors();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Unable to save doctor'));
    }
  };

  const deactivateDoctor = async (doc) => {
    try {
      await api.delete(`/doctors/${doc._id}`);
      toast.success(`${doc.fullName} deactivated`);
      loadDoctors();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const approvePendingFee = async (doc) => {
    try {
      await api.patch(`/doctors/${doc._id}`, { approvePendingFee: true });
      toast.success('Requested fee change approved');
      loadDoctors();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Doctor Management</h1>
          <p className="text-sm text-slate-500">Add, edit, verify fees, manage availability, and control doctor accounts.</p>
        </div>
        <button onClick={openCreate} className="btn-primary">
          <Plus className="h-4 w-4" /> Add Doctor
        </button>
      </div>

      <div className="card-surface p-4 flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && loadDoctors()}
            placeholder="Search doctors by name or specialization..."
            className="input-field pl-9"
          />
        </div>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="input-field w-44">
          <option value="">All Statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
        <button onClick={loadDoctors} className="btn-secondary">Filter</button>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="card-surface overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Doctor</th>
                <th className="px-4 py-3">Specialization</th>
                <th className="px-4 py-3">Fee</th>
                <th className="px-4 py-3">Days & Modes</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {doctors.map((doc) => (
                <tr key={doc._id} className="hover:bg-slate-50/60">
                  <td className="px-4 py-3">
                    <div className="font-semibold text-slate-900">{doc.fullName}</div>
                    <div className="text-xs text-slate-500">{doc.qualifications}</div>
                  </td>
                  <td className="px-4 py-3 text-slate-700">{doc.specialization}</td>
                  <td className="px-4 py-3">
                    <div className="font-semibold text-slate-900">₹{doc.consultationFee}</div>
                    {doc.pendingFeeApproval !== null && doc.pendingFeeApproval !== undefined && (
                      <button
                        onClick={() => approvePendingFee(doc)}
                        className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-amber-700 hover:underline"
                      >
                        <Check className="h-3 w-3" /> Approve ₹{doc.pendingFeeApproval}
                      </button>
                    )}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600">
                    <div>{(doc.availableDays || []).join(', ')}</div>
                    <div className="capitalize text-slate-400">{(doc.consultationModes || []).join(', ')}</div>
                  </td>
                  <td className="px-4 py-3"><StatusBadge status={doc.accountStatus} /></td>
                  <td className="px-4 py-3 text-right space-x-2">
                    <button onClick={() => openEdit(doc)} className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100">
                      <Edit3 className="h-3.5 w-3.5" /> Edit
                    </button>
                    {doc.accountStatus === 'active' && (
                      <button onClick={() => deactivateDoctor(doc)} className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-2.5 py-1 text-xs font-medium text-rose-700 hover:bg-rose-50">
                        <UserX className="h-3.5 w-3.5" /> Deactivate
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Doctor Profile' : 'Add New Doctor'}>
        <form onSubmit={handleSave} className="space-y-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Full Name *</label>
            <input required value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} className="input-field" />
          </div>
          {!editing && (
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">Email *</label>
                <input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="input-field" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">Temp Password *</label>
                <input required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="input-field" />
              </div>
            </div>
          )}
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Specialization *</label>
              <input required value={form.specialization} onChange={(e) => setForm({ ...form, specialization: e.target.value })} className="input-field" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Qualifications *</label>
              <input required value={form.qualifications} onChange={(e) => setForm({ ...form, qualifications: e.target.value })} className="input-field" />
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Experience (yrs)</label>
              <input type="number" min="0" value={form.experienceYears} onChange={(e) => setForm({ ...form, experienceYears: Number(e.target.value) })} className="input-field" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Fee (₹) *</label>
              <input required type="number" min="0" value={form.consultationFee} onChange={(e) => setForm({ ...form, consultationFee: Number(e.target.value) })} className="input-field" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Status</label>
              <select value={form.accountStatus} onChange={(e) => setForm({ ...form, accountStatus: e.target.value })} className="input-field">
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-3">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary">{editing ? 'Update Doctor' : 'Create Doctor'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

