import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import { CartProvider } from './context/CartContext';
import { ToastProvider } from './components/common/ToastProvider';
import ProtectedRoute from './routes/ProtectedRoute';

import PublicLayout from './components/layout/PublicLayout';
import HomePage from './pages/public/HomePage';
import AboutPage from './pages/public/AboutPage';
import DoctorsPublicPage from './pages/public/DoctorsPublicPage';
import ServicesOverviewPage from './pages/public/ServicesOverviewPage';
import {
  CorporatePackagesPage,
  DiagnosticLabPage,
  EquipmentRentalPage,
  EquipmentSalesPage,
  HomeCarePublicPage,
  OnlineConsultationPage,
  PharmacyPublicPage,
} from './pages/public/ServiceDetailPages';
import ContactPage from './pages/public/ContactPage';
import BlogsPage from './pages/public/BlogsPage';
import LoginPage from './pages/public/LoginPage';
import RegisterPage from './pages/public/RegisterPage';

import AdminShell from './pages/admin/AdminShell';
import AdminOverviewPage from './pages/admin/AdminOverviewPage';
import AdminDoctorsPage from './pages/admin/AdminDoctorsPage';
import AdminPatientsPage from './pages/admin/AdminPatientsPage';
import AdminAppointmentsPage from './pages/admin/AdminAppointmentsPage';
import AdminServicesAndPackagesPage from './pages/admin/AdminServicesAndPackagesPage';
import AdminDiagnosticsPage from './pages/admin/AdminDiagnosticsPage';
import AdminPharmacyPage from './pages/admin/AdminPharmacyPage';
import AdminEquipmentPage from './pages/admin/AdminEquipmentPage';
import AdminHomeCarePage from './pages/admin/AdminHomeCarePage';
import AdminPaymentsPage from './pages/admin/AdminPaymentsPage';
import AdminReportsPage from './pages/admin/AdminReportsPage';
import AdminSettingsPage from './pages/admin/AdminSettingsPage';

import DoctorShell from './pages/doctor/DoctorShell';
import DoctorOverviewPage from './pages/doctor/DoctorOverviewPage';
import DoctorAppointmentsPage from './pages/doctor/DoctorAppointmentsPage';
import DoctorAvailabilityPage from './pages/doctor/DoctorAvailabilityPage';
import DoctorPatientsPage from './pages/doctor/DoctorPatientsPage';
import DoctorPrescriptionsPage from './pages/doctor/DoctorPrescriptionsPage';
import DoctorProfilePage from './pages/doctor/DoctorProfilePage';

import PatientShell from './pages/patient/PatientShell';
import PatientOverviewPage from './pages/patient/PatientOverviewPage';
import PatientDoctorsAndBookingPage from './pages/patient/PatientDoctorsAndBookingPage';
import PatientConsultationsPage from './pages/patient/PatientConsultationsPage';
import PatientDiagnosticsPage from './pages/patient/PatientDiagnosticsPage';
import PatientPharmacyPage from './pages/patient/PatientPharmacyPage';
import PatientEquipmentPage from './pages/patient/PatientEquipmentPage';
import PatientHomeCarePage from './pages/patient/PatientHomeCarePage';
import PatientMedicalRecordsPage from './pages/patient/PatientMedicalRecordsPage';
import PatientProfilePage from './pages/patient/PatientProfilePage';

import ConsultationRoom from './components/consultation/ConsultationRoom';

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <SocketProvider>
          <CartProvider>
            <BrowserRouter>
              <Routes>
                {/* 15 Public Website Routes */}
                <Route element={<PublicLayout />}>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/about" element={<AboutPage />} />
                  <Route path="/doctors" element={<DoctorsPublicPage />} />
                  <Route path="/services" element={<ServicesOverviewPage />} />
                  <Route path="/services/online-consultation" element={<OnlineConsultationPage />} />
                  <Route path="/services/diagnostic-lab" element={<DiagnosticLabPage />} />
                  <Route path="/services/equipment-sales" element={<EquipmentSalesPage />} />
                  <Route path="/services/equipment-rental" element={<EquipmentRentalPage />} />
                  <Route path="/services/home-care" element={<HomeCarePublicPage />} />
                  <Route path="/services/corporate-packages" element={<CorporatePackagesPage />} />
                  <Route path="/services/pharmacy" element={<PharmacyPublicPage />} />
                  <Route path="/contact" element={<ContactPage />} />
                  <Route path="/blogs" element={<BlogsPage />} />
                  <Route path="/blogs/:slug" element={<BlogsPage />} />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/register" element={<RegisterPage />} />
                </Route>

                {/* Admin & Staff Dashboard */}
                <Route
                  path="/admin"
                  element={
                    <ProtectedRoute allowedRoles={['super_admin', 'admin', 'lab_staff', 'pharmacy_staff', 'homecare_staff']}>
                      <AdminShell />
                    </ProtectedRoute>
                  }
                >
                  <Route index element={<AdminOverviewPage />} />
                  <Route path="doctors" element={<AdminDoctorsPage />} />
                  <Route path="patients" element={<AdminPatientsPage />} />
                  <Route path="appointments" element={<AdminAppointmentsPage />} />
                  <Route path="services" element={<AdminServicesAndPackagesPage />} />
                  <Route path="diagnostics" element={<AdminDiagnosticsPage />} />
                  <Route path="pharmacy" element={<AdminPharmacyPage />} />
                  <Route path="equipment" element={<AdminEquipmentPage />} />
                  <Route path="home-care" element={<AdminHomeCarePage />} />
                  <Route path="payments" element={<AdminPaymentsPage />} />
                  <Route path="reports" element={<AdminReportsPage />} />
                  <Route path="settings" element={<AdminSettingsPage />} />
                </Route>

                {/* Doctor Dashboard */}
                <Route
                  path="/doctor"
                  element={
                    <ProtectedRoute allowedRoles={['doctor']}>
                      <DoctorShell />
                    </ProtectedRoute>
                  }
                >
                  <Route index element={<DoctorOverviewPage />} />
                  <Route path="appointments" element={<DoctorAppointmentsPage />} />
                  <Route path="availability" element={<DoctorAvailabilityPage />} />
                  <Route path="patients" element={<DoctorPatientsPage />} />
                  <Route path="prescriptions" element={<DoctorPrescriptionsPage />} />
                  <Route path="profile" element={<DoctorProfilePage />} />
                  <Route path="consultation/:id" element={<ConsultationRoom />} />
                </Route>

                {/* Patient Dashboard */}
                <Route
                  path="/patient"
                  element={
                    <ProtectedRoute allowedRoles={['patient']}>
                      <PatientShell />
                    </ProtectedRoute>
                  }
                >
                  <Route index element={<PatientOverviewPage />} />
                  <Route path="book-appointment" element={<PatientDoctorsAndBookingPage />} />
                  <Route path="consultations" element={<PatientConsultationsPage />} />
                  <Route path="consultation/:id" element={<ConsultationRoom />} />
                  <Route path="diagnostics" element={<PatientDiagnosticsPage />} />
                  <Route path="pharmacy" element={<PatientPharmacyPage />} />
                  <Route path="equipment" element={<PatientEquipmentPage />} />
                  <Route path="home-care" element={<PatientHomeCarePage />} />
                  <Route path="records" element={<PatientMedicalRecordsPage />} />
                  <Route path="profile" element={<PatientProfilePage />} />
                </Route>

                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </BrowserRouter>
          </CartProvider>
        </SocketProvider>
      </AuthProvider>
    </ToastProvider>
  );
}

