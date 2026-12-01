import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Search, Stethoscope } from 'lucide-react';
import api from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';

export default function DoctorsPublicPage() {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [specialization, setSpecialization] = useState('');

  const fetchDoctors = async () => {
    setLoading(true);
    try {
      const params = {};
      if (search.trim()) params.search = search.trim();
      if (specialization) params.specialization = specialization;
      const { data } = await api.get('/doctors', { params });
      setDoctors(data.doctors || []);
    } catch {
      setDoctors([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoctors();
  }, [specialization]);

  const specializations = [...new Set(doctors.map((d) => d.specialization).filter(Boolean))];

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-teal-700">Medical Team</span>
          <h1 className="mt-1 text-3xl font-bold text-slate-900">Our Doctors & Health Consultants</h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-600">
            Search verified specialists and book online or in-clinic consultations. Sample schedules and consultation fees are labeled as demo data until verified.
          </p>
        </div>
      </div>

      {/* Filters */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          fetchDoctors();
        }}
        className="mt-8 grid gap-3 sm:grid-cols-3"
      >
        <div className="relative sm:col-span-2">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by doctor name, specialization, or qualification..."
            className="input-field pl-10"
          />
        </div>
        <div className="flex gap-2">
          <select
            value={specialization}
            onChange={(e) => setSpecialization(e.target.value)}
            className="input-field"
          >
            <option value="">All Specializations</option>
            {specializations.map((sp) => (
              <option key={sp} value={sp}>
                {sp}
              </option>
            ))}
          </select>
          <button type="submit" className="btn-primary shrink-0">
            Search
          </button>
        </div>
      </form>

      {loading ? (
        <LoadingSpinner label="Loading doctors..." />
      ) : doctors.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            title="No doctors matched your filter"
            description="Try clearing the specialization filter or searching another keyword."
          />
        </div>
      ) : (
        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {doctors.map((doc) => (
            <div key={doc._id} className="card-surface flex flex-col justify-between p-6">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-teal-50 text-teal-700 font-bold text-lg">
                    {doc.profileImage ? (
                      <img src={doc.profileImage} alt={doc.fullName} className="h-14 w-14 rounded-xl object-cover" />
                    ) : (
                      <Stethoscope className="h-6 w-6" />
                    )}
                  </div>
                  {doc.isDemoData ? (
                    <span className="badge-demo">Demo Schedule/Fee</span>
                  ) : (
                    <span className="badge-verified">Verified</span>
                  )}
                </div>

                <h2 className="mt-4 text-lg font-semibold text-slate-900">{doc.fullName}</h2>
                <p className="text-sm font-medium text-teal-700">{doc.specialization}</p>
                <p className="mt-1 text-xs text-slate-500">{doc.qualifications}</p>
                {doc.experienceYears > 0 && (
                  <p className="mt-1 text-xs text-slate-500">{doc.experienceYears} years experience (demo)</p>
                )}

                <div className="mt-4 space-y-1.5 border-t border-slate-100 pt-3 text-xs text-slate-600">
                  <div className="flex justify-between">
                    <span>Consultation Fee</span>
                    <span className="font-semibold text-slate-900">₹{doc.consultationFee}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Available Days</span>
                    <span className="font-medium text-slate-800">
                      {(doc.availableDays || []).slice(0, 3).join(', ') || 'On Request'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Modes</span>
                    <span className="capitalize font-medium text-slate-800">
                      {(doc.consultationModes || ['online']).join(', ')}
                    </span>
                  </div>
                </div>
              </div>

              <Link to={`/patient/book-appointment?doctorId=${doc._id}`} className="btn-primary mt-5 w-full">
                <Calendar className="h-4 w-4" />
                Book Appointment
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

