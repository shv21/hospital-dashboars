import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarPlus, FlaskConical, Pill, Video } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import StatusBadge from '../../components/common/StatusBadge';

export default function PatientOverviewPage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({
    appointments: [],
    doctors: [],
    prescriptions: [],
    labBookings: [],
    orders: [],
    payments: [],
  });

  useEffect(() => {
    Promise.all([
      api.get('/appointments'),
      api.get('/doctors?limit=3'),
      api.get('/prescriptions'),
      api.get('/lab-bookings'),
      api.get('/orders'),
      api.get('/payments/history'),
    ])
      .then(([aRes, dRes, rxRes, lRes, oRes, pRes]) => {
        setData({
          appointments: aRes.data.appointments || [],
          doctors: dRes.data.doctors || [],
          prescriptions: rxRes.data.prescriptions || [],
          labBookings: lRes.data.bookings || [],
          orders: oRes.data.orders || [],
          payments: pRes.data.payments || [],
        });
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;

  const upcoming = data.appointments.filter((a) => ['pending', 'confirmed', 'rescheduled'].includes(a.status));
  const previous = data.appointments.filter((a) => ['completed', 'cancelled', 'no_show'].includes(a.status));
  const pendingLabs = data.labBookings.filter((b) => b.status !== 'report_ready' && b.status !== 'cancelled');

  return (
    <div className="space-y-6">
      <div className="card-surface flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center bg-gradient-to-r from-teal-50/80 to-white">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Welcome, {user?.fullName}</h1>
          <p className="mt-1 text-sm text-slate-600">
            Manage your consultations, lab reports, pharmacy orders, equipment rentals, and medical records in one place.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/patient/book-appointment" className="btn-primary">
            <CalendarPlus className="h-4 w-4" /> Book Appointment
          </Link>
          <Link to="/patient/diagnostics" className="btn-secondary">
            <FlaskConical className="h-4 w-4" /> Book Lab Test
          </Link>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="card-surface p-4"><div className="text-xs text-slate-500">Upcoming Appointments</div><div className="mt-1 text-2xl font-bold">{upcoming.length}</div></div>
        <div className="card-surface p-4"><div className="text-xs text-slate-500">Pending Lab Reports</div><div className="mt-1 text-2xl font-bold">{pendingLabs.length}</div></div>
        <div className="card-surface p-4"><div className="text-xs text-slate-500">Recent Prescriptions</div><div className="mt-1 text-2xl font-bold">{data.prescriptions.length}</div></div>
        <div className="card-surface p-4"><div className="text-xs text-slate-500">Pharmacy Orders</div><div className="mt-1 text-2xl font-bold">{data.orders.length}</div></div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Upcoming & Previous Appointments */}
        <div className="card-surface p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-slate-900">Upcoming Appointments</h2>
            <Link to="/patient/consultations" className="text-xs font-semibold text-teal-700 hover:underline">View All</Link>
          </div>
          {upcoming.length === 0 ? (
            <p className="text-xs text-slate-500 py-4">No upcoming appointments scheduled.</p>
          ) : (
            upcoming.slice(0, 3).map((a) => (
              <div key={a._id} className="flex items-center justify-between rounded-lg border p-3 text-xs">
                <div>
                  <div className="font-semibold text-slate-900">{a.doctorId?.fullName}</div>
                  <div className="text-slate-500">{a.date} • {a.timeSlot} ({a.consultationType})</div>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={a.status} />
                  {a.consultationType !== 'in_clinic' && (
                    <Link to={`/patient/consultation/${a._id}`} className="rounded bg-blue-600 px-2.5 py-1 text-white">
                      <Video className="h-3.5 w-3.5" />
                    </Link>
                  )}
                </div>
              </div>
            ))
          )}
          {previous.length > 0 && (
            <div className="pt-2 border-t text-xs text-slate-500">
              Previous consultations: {previous.length} completed/past
            </div>
          )}
        </div>

        {/* Available Doctors */}
        <div className="card-surface p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-slate-900">Available Doctors</h2>
            <Link to="/patient/book-appointment" className="text-xs font-semibold text-teal-700 hover:underline">Browse All</Link>
          </div>
          {data.doctors.map((d) => (
            <div key={d._id} className="flex items-center justify-between rounded-lg border p-3 text-xs">
              <div>
                <div className="font-semibold text-slate-900">{d.fullName}</div>
                <div className="text-slate-500">{d.specialization} • ₹{d.consultationFee}</div>
              </div>
              <Link to={`/patient/book-appointment?doctorId=${d._id}`} className="btn-secondary py-1 px-3 text-xs">
                Book
              </Link>
            </div>
          ))}
        </div>

        {/* Recent Prescriptions & Lab Reports */}
        <div className="card-surface p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-slate-900">Recent Prescriptions & Lab Bookings</h2>
            <Link to="/patient/records" className="text-xs font-semibold text-teal-700 hover:underline">Medical Records</Link>
          </div>
          {data.prescriptions.slice(0, 3).map((rx) => (
            <div key={rx._id} className="flex justify-between rounded-lg border p-3 text-xs">
              <span>{rx.prescriptionCode} • {rx.doctorId?.fullName}</span>
              <span className="text-slate-500">{rx.diagnosis}</span>
            </div>
          ))}
          {data.labBookings.slice(0, 3).map((lb) => (
            <div key={lb._id} className="flex justify-between rounded-lg border p-3 text-xs">
              <span>{lb.testName} ({lb.preferredDate})</span>
              <StatusBadge status={lb.status} />
            </div>
          ))}
        </div>

        {/* Recent Orders & Payments */}
        <div className="card-surface p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-slate-900">Recent Pharmacy Orders & Payments</h2>
            <Link to="/patient/pharmacy" className="text-xs font-semibold text-teal-700 hover:underline">
              <Pill className="inline h-3.5 w-3.5 mr-1" />Pharmacy
            </Link>
          </div>
          {data.orders.slice(0, 2).map((o) => (
            <div key={o._id} className="flex justify-between rounded-lg border p-3 text-xs">
              <span>{o.orderCode} • ₹{o.totalAmount}</span>
              <StatusBadge status={o.status} />
            </div>
          ))}
          {data.payments.slice(0, 3).map((p) => (
            <div key={p._id} className="flex justify-between rounded-lg border bg-slate-50 p-3 text-xs">
              <span>{p.transactionCode} • {p.entityType.replace(/_/g, ' ')} • ₹{p.amount}</span>
              <StatusBadge status={p.status} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

