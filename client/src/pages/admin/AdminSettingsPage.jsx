import { useEffect, useState } from 'react';
import { Plus, Save } from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import { useToast } from '../../components/common/ToastProvider';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Modal from '../../components/common/Modal';

export default function AdminSettingsPage() {
  const toast = useToast();
  const [settings, setSettings] = useState(null);
  const [staff, setStaff] = useState([]);
  const [logs, setLogs] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [staffModal, setStaffModal] = useState(false);
  const [staffForm, setStaffForm] = useState({ fullName: '', email: '', phone: '', role: 'lab_staff', password: 'Password@123' });

  const loadAll = async () => {
    setLoading(true);
    try {
      const [sRes, stRes, lRes, iRes] = await Promise.all([
        api.get('/admin/settings'),
        api.get('/admin/staff'),
        api.get('/admin/audit-logs'),
        api.get('/admin/inquiries'),
      ]);
      setSettings(sRes.data.settings);
      setStaff(stRes.data.users || []);
      setLogs(lRes.data.logs || []);
      setInquiries(iRes.data.inquiries || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const saveSettings = async (e) => {
    e.preventDefault();
    try {
      await api.patch('/admin/settings', settings);
      toast.success('Organization settings saved');
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const addStaff = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/staff', staffForm);
      toast.success('Staff member created');
      setStaffModal(false);
      loadAll();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (loading || !settings) return <LoadingSpinner />;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Admin Settings & Security Logs</h1>
        <p className="text-sm text-slate-500">Organization profile, notification toggles, staff role management, and DPDP audit logs.</p>
      </div>

      <form onSubmit={saveSettings} className="card-surface p-6 space-y-4">
        <h2 className="text-base font-semibold text-slate-900">Organization Profile & Configuration</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Organization Name</label>
            <input value={settings.organizationName} onChange={(e) => setSettings({ ...settings, organizationName: e.target.value })} className="input-field" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Operating Hours</label>
            <input value={settings.operatingHours} onChange={(e) => setSettings({ ...settings, operatingHours: e.target.value })} className="input-field" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Phone</label>
            <input value={settings.phone} onChange={(e) => setSettings({ ...settings, phone: e.target.value })} className="input-field" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Support Email</label>
            <input value={settings.email} onChange={(e) => setSettings({ ...settings, email: e.target.value })} className="input-field" />
          </div>
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">Address</label>
          <input value={settings.address} onChange={(e) => setSettings({ ...settings, address: e.target.value })} className="input-field" />
        </div>
        <div className="flex flex-wrap gap-6 pt-2 text-xs text-slate-700">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={settings.razorpayTestMode}
              onChange={(e) => setSettings({ ...settings, razorpayTestMode: e.target.checked })}
            />
            Razorpay Test Mode Enabled
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={settings.notifications?.emailEnabled}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  notifications: { ...settings.notifications, emailEnabled: e.target.checked },
                })
              }
            />
            Email Notifications (Nodemailer)
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={settings.notifications?.smsEnabled}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  notifications: { ...settings.notifications, smsEnabled: e.target.checked },
                })
              }
            />
            SMS Alerts (Configurable Provider)
          </label>
        </div>
        <button type="submit" className="btn-primary">
          <Save className="h-4 w-4" /> Save Configuration
        </button>
      </form>

      {/* Staff Roles */}
      <div className="card-surface p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-slate-900">Administrative & Staff Accounts</h2>
          <button onClick={() => setStaffModal(true)} className="btn-secondary py-1.5 text-xs">
            <Plus className="h-3.5 w-3.5" /> Add Staff Role
          </button>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {staff.map((u) => (
            <div key={u._id} className="rounded-lg border border-slate-200 p-3 text-xs">
              <div className="font-semibold text-slate-900">{u.fullName}</div>
              <div className="text-slate-500">{u.email}</div>
              <div className="mt-1 inline-block rounded bg-teal-50 px-2 py-0.5 font-medium text-teal-700 capitalize">
                {u.role.replace(/_/g, ' ')}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Contact Inquiries */}
      {inquiries.length > 0 && (
        <div className="card-surface p-6">
          <h2 className="text-base font-semibold text-slate-900 mb-3">Public Contact Inquiries ({inquiries.length})</h2>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {inquiries.map((inq) => (
              <div key={inq._id} className="rounded-lg border border-slate-200 p-3 text-xs">
                <div className="flex justify-between font-semibold">
                  <span>{inq.name} • {inq.topic}</span>
                  <span className="text-slate-400">{new Date(inq.createdAt).toLocaleString()}</span>
                </div>
                <div className="text-slate-600 mt-1">{inq.message}</div>
                <div className="text-slate-400 mt-1">{inq.email} | {inq.phone}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Audit Logs */}
      <div className="card-surface overflow-x-auto">
        <div className="border-b px-5 py-3 font-semibold text-slate-900">Security & DPDP Audit Trail (Latest 100)</div>
        <table className="w-full text-left text-xs">
          <thead className="border-b bg-slate-50 uppercase text-slate-500">
            <tr>
              <th className="px-4 py-2.5">Timestamp</th>
              <th className="px-4 py-2.5">Actor</th>
              <th className="px-4 py-2.5">Action</th>
              <th className="px-4 py-2.5">Resource</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {logs.slice(0, 25).map((log) => (
              <tr key={log._id}>
                <td className="px-4 py-2 text-slate-500">{new Date(log.createdAt).toLocaleString()}</td>
                <td className="px-4 py-2">{log.actorId?.fullName || 'System'} ({log.actorRole})</td>
                <td className="px-4 py-2 font-mono font-medium text-slate-800">{log.action}</td>
                <td className="px-4 py-2 text-slate-600">{log.resourceType} {log.resourceId}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal isOpen={staffModal} onClose={() => setStaffModal(false)} title="Create Staff Account">
        <form onSubmit={addStaff} className="space-y-3">
          <input required placeholder="Full Name" value={staffForm.fullName} onChange={(e) => setStaffForm({ ...staffForm, fullName: e.target.value })} className="input-field" />
          <input required type="email" placeholder="Email" value={staffForm.email} onChange={(e) => setStaffForm({ ...staffForm, email: e.target.value })} className="input-field" />
          <input placeholder="Phone" value={staffForm.phone} onChange={(e) => setStaffForm({ ...staffForm, phone: e.target.value })} className="input-field" />
          <select value={staffForm.role} onChange={(e) => setStaffForm({ ...staffForm, role: e.target.value })} className="input-field">
            <option value="admin">Admin</option>
            <option value="lab_staff">Lab Staff</option>
            <option value="pharmacy_staff">Pharmacy Staff</option>
            <option value="homecare_staff">Home Care Staff</option>
          </select>
          <input required placeholder="Temporary Password" value={staffForm.password} onChange={(e) => setStaffForm({ ...staffForm, password: e.target.value })} className="input-field" />
          <button type="submit" className="btn-primary w-full">Create Staff User</button>
        </form>
      </Modal>
    </div>
  );
}

