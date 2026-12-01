import { CalendarCheck, Clock, FileText, LayoutDashboard, UserCog, Users } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';

const DOCTOR_NAV = [
  { label: 'Overview', to: '/doctor', icon: LayoutDashboard, end: true },
  { label: 'Appointments', to: '/doctor/appointments', icon: CalendarCheck },
  { label: 'Availability', to: '/doctor/availability', icon: Clock },
  { label: 'My Patients', to: '/doctor/patients', icon: Users },
  { label: 'Prescriptions', to: '/doctor/prescriptions', icon: FileText },
  { label: 'Doctor Profile', to: '/doctor/profile', icon: UserCog },
];

export default function DoctorShell() {
  return <DashboardLayout title="Doctor Portal" navItems={DOCTOR_NAV} profilePath="/doctor/profile" />;
}

