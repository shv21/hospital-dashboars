import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import { useToast } from '../../components/common/ToastProvider';
import Modal from '../../components/common/Modal';
import StatusBadge from '../../components/common/StatusBadge';

export default function AdminServicesAndPackagesPage() {
  const toast = useToast();
  const [services, setServices] = useState([]);
  const [packages, setPackages] = useState([]);
  const [svcModal, setSvcModal] = useState(false);
  const [pkgModal, setPkgModal] = useState(false);
  const [svcForm, setSvcForm] = useState({ name: '', category: 'online_consultation', description: '', price: 500, durationMinutes: 30, bookingRequirements: '' });
  const [pkgForm, setPkgForm] = useState({ name: '', targetAudience: 'corporate', description: '', pricePerPerson: 999, minGroupSize: 10, inclusionsText: '' });

  const loadAll = async () => {
    try {
      const [sRes, pRes] = await Promise.all([
        api.get('/services?includeInactive=true'),
        api.get('/corporate-packages?includeInactive=true'),
      ]);
      setServices(sRes.data.services || []);
      setPackages(pRes.data.packages || []);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const createService = async (e) => {
    e.preventDefault();
    try {
      await api.post('/services', svcForm);
      toast.success('Service added');
      setSvcModal(false);
      loadAll();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const toggleService = async (svc) => {
    await api.patch(`/services/${svc._id}`, { isActive: !svc.isActive });
    toast.success('Service status updated');
    loadAll();
  };

  const createPackage = async (e) => {
    e.preventDefault();
    try {
      await api.post('/corporate-packages', {
        ...pkgForm,
        inclusions: pkgForm.inclusionsText.split(',').map((s) => s.trim()).filter(Boolean),
      });
      toast.success('Health package added');
      setPkgModal(false);
      loadAll();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const togglePackage = async (pkg) => {
    await api.patch(`/corporate-packages/${pkg._id}`, { isActive: !pkg.isActive });
    toast.success('Package status updated');
    loadAll();
  };

  return (
    <div className="space-y-8">
      <div>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Services Management</h1>
            <p className="text-sm text-slate-500">Create, price, activate, and deactivate healthcare services.</p>
          </div>
          <button onClick={() => setSvcModal(true)} className="btn-primary">
            <Plus className="h-4 w-4" /> Add Service
          </button>
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {services.map((svc) => (
            <div key={svc._id} className="card-surface p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-teal-700 capitalize">{svc.category.replace(/_/g, ' ')}</span>
                  <StatusBadge status={svc.isActive ? 'active' : 'inactive'} />
                </div>
                <h3 className="mt-2 font-semibold text-slate-900">{svc.name}</h3>
                <p className="mt-1 text-xs text-slate-600">{svc.description}</p>
              </div>
              <div className="mt-4 flex items-center justify-between border-t pt-3">
                <span className="font-bold text-slate-900">₹{svc.price}</span>
                <button onClick={() => toggleService(svc)} className="btn-secondary py-1 px-3 text-xs">
                  {svc.isActive ? 'Deactivate' : 'Activate'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900">Corporate & Village Health Packages</h2>
          <button onClick={() => setPkgModal(true)} className="btn-blue">
            <Plus className="h-4 w-4" /> Add Package
          </button>
        </div>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {packages.map((pkg) => (
            <div key={pkg._id} className="card-surface p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-blue-700 capitalize">{pkg.targetAudience}</span>
                  <StatusBadge status={pkg.isActive ? 'active' : 'inactive'} />
                </div>
                <h3 className="mt-2 font-semibold text-slate-900">{pkg.name}</h3>
                <p className="mt-1 text-xs text-slate-600">{pkg.description}</p>
              </div>
              <div className="mt-4 flex items-center justify-between border-t pt-3">
                <span className="font-bold text-slate-900">₹{pkg.pricePerPerson}/person</span>
                <button onClick={() => togglePackage(pkg)} className="btn-secondary py-1 px-3 text-xs">
                  {pkg.isActive ? 'Deactivate' : 'Activate'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <Modal isOpen={svcModal} onClose={() => setSvcModal(false)} title="Create Healthcare Service">
        <form onSubmit={createService} className="space-y-3">
          <input required placeholder="Service Name" value={svcForm.name} onChange={(e) => setSvcForm({ ...svcForm, name: e.target.value })} className="input-field" />
          <select value={svcForm.category} onChange={(e) => setSvcForm({ ...svcForm, category: e.target.value })} className="input-field">
            <option value="online_consultation">Online Consultation</option>
            <option value="diagnostic_test">Diagnostic Test</option>
            <option value="equipment_sale">Equipment Sale</option>
            <option value="equipment_rental">Equipment Rental</option>
            <option value="home_care">Home Care</option>
            <option value="corporate_package">Corporate Package</option>
            <option value="pharmacy">Pharmacy</option>
          </select>
          <textarea required placeholder="Description" value={svcForm.description} onChange={(e) => setSvcForm({ ...svcForm, description: e.target.value })} className="input-field" />
          <div className="grid grid-cols-2 gap-3">
            <input type="number" required placeholder="Price (₹)" value={svcForm.price} onChange={(e) => setSvcForm({ ...svcForm, price: Number(e.target.value) })} className="input-field" />
            <input type="number" placeholder="Duration (mins)" value={svcForm.durationMinutes} onChange={(e) => setSvcForm({ ...svcForm, durationMinutes: Number(e.target.value) })} className="input-field" />
          </div>
          <button type="submit" className="btn-primary w-full">Save Service</button>
        </form>
      </Modal>

      <Modal isOpen={pkgModal} onClose={() => setPkgModal(false)} title="Add Health Package">
        <form onSubmit={createPackage} className="space-y-3">
          <input required placeholder="Package Name" value={pkgForm.name} onChange={(e) => setPkgForm({ ...pkgForm, name: e.target.value })} className="input-field" />
          <select value={pkgForm.targetAudience} onChange={(e) => setPkgForm({ ...pkgForm, targetAudience: e.target.value })} className="input-field">
            <option value="corporate">Corporate</option>
            <option value="village">Village Health Camp</option>
            <option value="family">Family</option>
          </select>
          <textarea required placeholder="Description" value={pkgForm.description} onChange={(e) => setPkgForm({ ...pkgForm, description: e.target.value })} className="input-field" />
          <input placeholder="Inclusions (comma-separated)" value={pkgForm.inclusionsText} onChange={(e) => setPkgForm({ ...pkgForm, inclusionsText: e.target.value })} className="input-field" />
          <div className="grid grid-cols-2 gap-3">
            <input type="number" required placeholder="Price per person" value={pkgForm.pricePerPerson} onChange={(e) => setPkgForm({ ...pkgForm, pricePerPerson: Number(e.target.value) })} className="input-field" />
            <input type="number" placeholder="Min Group Size" value={pkgForm.minGroupSize} onChange={(e) => setPkgForm({ ...pkgForm, minGroupSize: Number(e.target.value) })} className="input-field" />
          </div>
          <button type="submit" className="btn-primary w-full">Create Package</button>
        </form>
      </Modal>
    </div>
  );
}

