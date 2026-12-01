import {
  Activity,
  BriefcaseMedical,
  CalendarCheck,
  CreditCard,
  FileSpreadsheet,
  FlaskConical,
  Home,
  LayoutDashboard,
  Pill,
  Settings,
  Stethoscope,
  Users,
} from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { useAuth } from '../../context/AuthContext';

const ADMIN_NAV = [
  { label: 'Overview', to: '/admin', icon: LayoutDashboard, end: true, roles: ['super_admin', 'admin', 'lab_staff', 'pharmacy_staff', 'homecare_staff'] },
  { label: 'Doctors', to: '/admin/doctors', icon: Stethoscope, roles: ['super_admin', 'admin'] },
  { label: 'Patients', to: '/admin/patients', icon: Users, roles: ['super_admin', 'admin'] },
  { label: 'Appointments', to: '/admin/appointments', icon: CalendarCheck, roles: ['super_admin', 'admin'] },
  { label: 'Services & Packages', to: '/admin/services', icon: BriefcaseMedical, roles: ['super_admin', 'admin'] },
  { label: 'Diagnostic Lab', to: '/admin/diagnostics', icon: FlaskConical, roles: ['super_admin', 'admin', 'lab_staff'] },
  { label: 'Pharmacy', to: '/admin/pharmacy', icon: Pill, roles: ['super_admin', 'admin', 'pharmacy_staff'] },
  { label: 'Medical Equipment', to: '/admin/equipment', icon: Activity, roles: ['super_admin', 'admin'] },
  { label: 'Home Care', to: '/admin/home-care', icon: Home, roles: ['super_admin', 'admin', 'homecare_staff'] },
  { label: 'Payments', to: '/admin/payments', icon: CreditCard, roles: ['super_admin', 'admin'] },
  { label: 'Reports & Export', to: '/admin/reports', icon: FileSpreadsheet, roles: ['super_admin', 'admin'] },
  { label: 'Settings & Logs', to: '/admin/settings', icon: Settings, roles: ['super_admin', 'admin'] },
];

export default function AdminShell() {
  const { user } = useAuth();
  const visibleNav = ADMIN_NAV.filter((item) => !item.roles || item.roles.includes(user?.role));
  const titleMap = {
    lab_staff: 'Diagnostic Lab Portal',
    pharmacy_staff: 'Pharmacy Portal',
    homecare_staff: 'Home Care Portal',
  };

  return (
    <DashboardLayout
      title={titleMap[user?.role] || 'Admin Portal'}
      navItems={visibleNav}
      profilePath={user?.role === 'admin' || user?.role === 'super_admin' ? '/admin/settings' : '/admin'}
    />
  );
}
