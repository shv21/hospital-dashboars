import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Video } from 'lucide-react';
import api from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import StatusBadge from '../../components/common/StatusBadge';

export default function DoctorOverviewPage() {
  const [stats, setStats] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get('/doctors/me/stats'), api.get('/appointments')])
      .then(([sRes, aRes]) => {
        setStats(sRes.data.stats);
        setAppointments(aRes.data.appointments || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;

  const kpis = [
    { label: "Today's Appointments", value: stats?.todayAppointments ?? 0 },
    { label: 'Upcoming', value: stats?.upcomingAppointments ?? 0 },
    { label: 'Pending Requests', value: stats?.pendingRequests ?? 0 },
    { label: 'Completed', value: stats?.completedConsultations ?? 0 },
    { label: 'Total Patients', value: stats?.totalPatients ?? 0 },
    { label: 'Consultation Earnings', value: `₹${stats?.earnings ?? 0}` },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Doctor Dashboard</h1>
        <p className="text-sm text-slate-500">Manage today&apos;s consultations, patient requests, and digital prescriptions.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {kpis.map((k) => (
          <div key={k.label} className="card-surface p-4">
            <div className="text-xs font-medium text-slate-500">{k.label}</div>
            <div className="mt-1.5 text-2xl font-bold text-slate-900">{k.value}</div>
          </div>
        ))}
      </div>

      <div className="card-surface p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-slate-900">Recent & Upcoming Consultations</h2>
          <Link to="/doctor/appointments" className="text-xs font-semibold text-teal-700 hover:underline">
            Manage All →
          </Link>
        </div>
        <div className="space-y-3">
          {appointments.slice(0, 6).map((apt) => (
            <div key={apt._id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-slate-900">{apt.patientId?.fullName}</span>
                  <StatusBadge status={apt.status} />
                </div>
                <div className="mt-1 text-xs text-slate-500">
                  {apt.date} at {apt.timeSlot} • {apt.consultationType} • Reason: {apt.reason}
                </div>
              </div>
              {['confirmed', 'rescheduled', 'pending'].includes(apt.status) && (
                <Link to={`/doctor/consultation/${apt._id}`} className="btn-primary py-1.5 text-xs">
                  <Video className="h-3.5 w-3.5" /> Open Consultation Room
                </Link>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

