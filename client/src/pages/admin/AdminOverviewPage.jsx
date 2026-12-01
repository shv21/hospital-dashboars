import { useEffect, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import api from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const PIE_COLORS = ['#0d9488', '#2563eb', '#f59e0b', '#e11d48', '#6366f1'];

export default function AdminOverviewPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/admin/overview')
      .then((res) => setData(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner label="Loading live database metrics..." />;
  if (!data) return null;

  const { metrics, charts } = data;

  const kpis = [
    { label: 'Total Patients', value: metrics.totalPatients },
    { label: 'Total Doctors', value: metrics.totalDoctors },
    { label: 'Active Doctors', value: metrics.activeDoctors },
    { label: "Today's Appointments", value: metrics.todaysAppointments },
    { label: 'Pending Appointments', value: metrics.pendingAppointments },
    { label: 'Completed Appointments', value: metrics.completedAppointments },
    { label: 'Cancelled Appointments', value: metrics.cancelledAppointments },
    { label: 'Total Revenue', value: `₹${metrics.totalRevenue}` },
    { label: 'Pending Payments', value: `₹${metrics.pendingPayments}` },
    { label: 'Diagnostic Bookings', value: metrics.diagnosticBookings },
    { label: 'Pharmacy Orders', value: metrics.pharmacyOrders },
    { label: 'Home Care Requests', value: metrics.homeCareRequests },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Admin Overview</h1>
        <p className="text-sm text-slate-500">
          Real-time operational metrics computed directly from database records.
        </p>
      </div>

      {/* KPI Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((item) => (
          <div key={item.label} className="card-surface p-4">
            <div className="text-xs font-medium text-slate-500">{item.label}</div>
            <div className="mt-1.5 text-2xl font-bold text-slate-900">{item.value}</div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card-surface p-5">
          <h2 className="text-sm font-semibold text-slate-900">Monthly Revenue & Trends</h2>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={charts.monthlyTrends}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="revenue" name="Revenue (₹)" stroke="#0d9488" strokeWidth={2} />
                <Line type="monotone" dataKey="appointments" name="Appointments" stroke="#2563eb" strokeWidth={2} />
                <Line type="monotone" dataKey="registrations" name="Patients" stroke="#6366f1" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card-surface p-5">
          <h2 className="text-sm font-semibold text-slate-900">Service-Wise Bookings</h2>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.serviceWiseBookings}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="service" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="count" name="Bookings" fill="#0d9488" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card-surface p-5 lg:col-span-2">
          <h2 className="text-sm font-semibold text-slate-900">Payment Statistics Breakdown</h2>
          <div className="mt-4 grid gap-6 md:grid-cols-2 items-center">
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={charts.paymentStats.filter((p) => p.count > 0)}
                    dataKey="count"
                    nameKey="status"
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    label
                  >
                    {charts.paymentStats.map((entry, index) => (
                      <Cell key={entry.status} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-2">
              {charts.paymentStats.map((p) => (
                <div key={p.status} className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50 px-4 py-2.5 text-sm">
                  <span className="font-medium text-slate-700">{p.status}</span>
                  <span className="text-slate-900 font-semibold">
                    {p.count} txns • ₹{p.amount}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

