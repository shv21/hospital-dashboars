import {
  Activity,
  CalendarPlus,
  FileHeart,
  FlaskConical,
  Home,
  LayoutDashboard,
  Pill,
  Settings,
  Video,
} from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';

const PATIENT_NAV = [
  { label: 'Overview', to: '/patient', icon: LayoutDashboard, end: true },
  { label: 'Book Appointment', to: '/patient/book-appointment', icon: CalendarPlus },
  { label: 'Online Consultations', to: '/patient/consultations', icon: Video },
  { label: 'Diagnostic Tests', to: '/patient/diagnostics', icon: FlaskConical },
  { label: 'Pharmacy & Orders', to: '/patient/pharmacy', icon: Pill },
  { label: 'Medical Equipment', to: '/patient/equipment', icon: Activity },
  { label: 'Home Care', to: '/patient/home-care', icon: Home },
  { label: 'Medical Records', to: '/patient/records', icon: FileHeart },
  { label: 'Profile & Settings', to: '/patient/profile', icon: Settings },
];

export default function PatientShell() {
  return <DashboardLayout title="Patient Portal" navItems={PATIENT_NAV} profilePath="/patient/profile" />;
}

