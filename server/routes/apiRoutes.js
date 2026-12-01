import { Router } from 'express';
import { body } from 'express-validator';
import * as doctorCtrl from '../controllers/doctorController.js';
import * as patientCtrl from '../controllers/patientController.js';
import * as aptCtrl from '../controllers/appointmentController.js';
import * as diagCtrl from '../controllers/diagnosticController.js';
import * as pharmCtrl from '../controllers/pharmacyController.js';
import * as equipCtrl from '../controllers/equipmentController.js';
import * as homeCtrl from '../controllers/homeCareController.js';
import * as rxCtrl from '../controllers/prescriptionController.js';
import * as payCtrl from '../controllers/paymentController.js';
import * as adminCtrl from '../controllers/adminController.js';
import * as fileCtrl from '../controllers/recordAndFileController.js';
import { ADMIN_ROLES, optionalAuth, requireAuth, requireRoles } from '../middleware/auth.js';
import { asyncHandler, validateRequest } from '../middleware/errorHandler.js';
import { uploadMiddleware } from '../services/storageService.js';

const router = Router();

// Public & Health
router.get('/health', (_req, res) => res.json({ status: 'ok', service: 'New Tech Solutions Healthcare API' }));
router.post(
  '/public/contact',
  [
    body('name').notEmpty().withMessage('Name is required'),
    body('email').isEmail().withMessage('Valid email is required'),
    body('phone').notEmpty().withMessage('Phone is required'),
    body('message').notEmpty().withMessage('Message is required'),
    validateRequest,
  ],
  asyncHandler(adminCtrl.submitContactInquiry)
);

// Doctors
router.get('/doctors', optionalAuth, asyncHandler(doctorCtrl.listDoctors));
router.get('/doctors/me/profile', requireAuth, requireRoles('doctor'), asyncHandler(doctorCtrl.getMyDoctorProfile));
router.get('/doctors/me/stats', requireAuth, requireRoles('doctor'), asyncHandler(doctorCtrl.getMyDoctorStats));
router.get('/doctors/me/patients', requireAuth, requireRoles('doctor'), asyncHandler(doctorCtrl.getMyDoctorPatients));
router.get('/doctors/:id', asyncHandler(doctorCtrl.getDoctorById));
router.post('/doctors', requireAuth, requireRoles(...ADMIN_ROLES), asyncHandler(doctorCtrl.createDoctor));
router.patch('/doctors/:id', requireAuth, requireRoles(...ADMIN_ROLES, 'doctor'), asyncHandler(doctorCtrl.updateDoctor));
router.delete('/doctors/:id', requireAuth, requireRoles(...ADMIN_ROLES), asyncHandler(doctorCtrl.deleteDoctor));

// Patients
router.get('/patients', requireAuth, requireRoles(...ADMIN_ROLES), asyncHandler(patientCtrl.listPatients));
router.get('/patients/me', requireAuth, requireRoles('patient'), asyncHandler(patientCtrl.getMyPatientProfile));
router.patch('/patients/me', requireAuth, requireRoles('patient'), asyncHandler(patientCtrl.updateMyPatientProfile));
router.post('/patients/me/request-deletion', requireAuth, requireRoles('patient'), asyncHandler(patientCtrl.requestAccountDeletion));
router.get('/patients/:id', requireAuth, asyncHandler(patientCtrl.getPatientById));
router.patch('/patients/:id/status', requireAuth, requireRoles(...ADMIN_ROLES), asyncHandler(patientCtrl.updatePatientAccountStatus));

// Appointments
router.post(
  '/appointments',
  requireAuth,
  requireRoles('patient', ...ADMIN_ROLES),
  [
    body('doctorId').notEmpty().withMessage('Doctor is required'),
    body('date').notEmpty().withMessage('Date is required'),
    body('timeSlot').notEmpty().withMessage('Time slot is required'),
    body('reason').notEmpty().withMessage('Reason is required'),
    validateRequest,
  ],
  asyncHandler(aptCtrl.createAppointment)
);
router.get('/appointments', requireAuth, asyncHandler(aptCtrl.listAppointments));
router.get('/appointments/:id', requireAuth, asyncHandler(aptCtrl.getAppointmentById));
router.patch('/appointments/:id', requireAuth, asyncHandler(aptCtrl.updateAppointment));
router.delete('/appointments/:id', requireAuth, asyncHandler(aptCtrl.cancelAppointment));
router.post('/appointments/:id/chat', requireAuth, asyncHandler(aptCtrl.postAppointmentChat));

// Prescriptions
router.post('/prescriptions', requireAuth, requireRoles('doctor'), asyncHandler(rxCtrl.createPrescription));
router.get('/prescriptions', requireAuth, asyncHandler(rxCtrl.listPrescriptions));
router.get('/prescriptions/:id/pdf', requireAuth, asyncHandler(rxCtrl.downloadPrescriptionPdf));

// Services & Corporate Packages
router.get('/services', optionalAuth, asyncHandler(adminCtrl.listServices));
router.post('/services', requireAuth, requireRoles(...ADMIN_ROLES), asyncHandler(adminCtrl.createService));
router.patch('/services/:id', requireAuth, requireRoles(...ADMIN_ROLES), asyncHandler(adminCtrl.updateService));

router.get('/corporate-packages', optionalAuth, asyncHandler(adminCtrl.listCorporatePackages));
router.post('/corporate-packages', requireAuth, requireRoles(...ADMIN_ROLES), asyncHandler(adminCtrl.createCorporatePackage));
router.patch('/corporate-packages/:id', requireAuth, requireRoles(...ADMIN_ROLES), asyncHandler(adminCtrl.updateCorporatePackage));

// Diagnostic Lab
router.get('/diagnostics', optionalAuth, asyncHandler(diagCtrl.listTests));
router.post('/diagnostics', requireAuth, requireRoles(...ADMIN_ROLES, 'lab_staff'), asyncHandler(diagCtrl.createTest));
router.patch('/diagnostics/:id', requireAuth, requireRoles(...ADMIN_ROLES, 'lab_staff'), asyncHandler(diagCtrl.updateTest));
router.post('/lab-bookings', requireAuth, requireRoles('patient', ...ADMIN_ROLES), asyncHandler(diagCtrl.createLabBooking));
router.get('/lab-bookings', requireAuth, asyncHandler(diagCtrl.listLabBookings));
router.patch('/lab-bookings/:id', requireAuth, requireRoles(...ADMIN_ROLES, 'lab_staff'), asyncHandler(diagCtrl.updateLabBooking));
router.post(
  '/lab-bookings/:id/report',
  requireAuth,
  requireRoles(...ADMIN_ROLES, 'lab_staff'),
  uploadMiddleware.single('file'),
  asyncHandler(diagCtrl.uploadLabReport)
);

// Pharmacy
router.get('/medicines', optionalAuth, asyncHandler(pharmCtrl.listMedicines));
router.post('/medicines', requireAuth, requireRoles(...ADMIN_ROLES, 'pharmacy_staff'), asyncHandler(pharmCtrl.createMedicine));
router.patch('/medicines/:id', requireAuth, requireRoles(...ADMIN_ROLES, 'pharmacy_staff'), asyncHandler(pharmCtrl.updateMedicine));
router.post(
  '/orders',
  requireAuth,
  requireRoles('patient', ...ADMIN_ROLES),
  uploadMiddleware.single('prescription'),
  asyncHandler(pharmCtrl.createPharmacyOrder)
);
router.get('/orders', requireAuth, asyncHandler(pharmCtrl.listPharmacyOrders));
router.patch('/orders/:id', requireAuth, requireRoles(...ADMIN_ROLES, 'pharmacy_staff'), asyncHandler(pharmCtrl.updatePharmacyOrder));

// Medical Equipment
router.get('/equipment', optionalAuth, asyncHandler(equipCtrl.listEquipment));
router.post('/equipment', requireAuth, requireRoles(...ADMIN_ROLES), asyncHandler(equipCtrl.createEquipment));
router.patch('/equipment/:id', requireAuth, requireRoles(...ADMIN_ROLES), asyncHandler(equipCtrl.updateEquipment));
router.post('/equipment-requests', requireAuth, requireRoles('patient', ...ADMIN_ROLES), asyncHandler(equipCtrl.createEquipmentRequest));
router.get('/equipment-requests', requireAuth, asyncHandler(equipCtrl.listEquipmentRequests));
router.patch('/equipment-requests/:id', requireAuth, requireRoles(...ADMIN_ROLES), asyncHandler(equipCtrl.updateEquipmentRequest));

// Home Care
router.post('/home-care', requireAuth, requireRoles('patient', ...ADMIN_ROLES), asyncHandler(homeCtrl.createHomeCareRequest));
router.get('/home-care', requireAuth, asyncHandler(homeCtrl.listHomeCareRequests));
router.patch('/home-care/:id', requireAuth, requireRoles(...ADMIN_ROLES, 'homecare_staff'), asyncHandler(homeCtrl.updateHomeCareRequest));

// Payments
router.post('/payments/create-order', requireAuth, asyncHandler(payCtrl.createOrder));
router.post('/payments/verify', requireAuth, asyncHandler(payCtrl.verifyPayment));
router.get('/payments/history', requireAuth, asyncHandler(payCtrl.listPaymentHistory));
router.post('/payments/:id/refund', requireAuth, requireRoles(...ADMIN_ROLES), asyncHandler(payCtrl.refundPayment));

// Medical Records, Notifications & Protected Files
router.get('/medical-records', requireAuth, asyncHandler(fileCtrl.listMedicalRecords));
router.post('/medical-records', requireAuth, requireRoles('patient'), uploadMiddleware.single('file'), asyncHandler(fileCtrl.uploadMedicalRecord));
router.get('/files/:key', requireAuth, asyncHandler(fileCtrl.downloadProtectedFile));
router.get('/notifications', requireAuth, asyncHandler(fileCtrl.listNotifications));
router.patch('/notifications/read-all', requireAuth, asyncHandler(fileCtrl.markAllNotificationsRead));

// Admin Overview, Reports, Settings, Staff, Audit Logs
router.get('/admin/overview', requireAuth, requireRoles(...ADMIN_ROLES, 'lab_staff', 'pharmacy_staff', 'homecare_staff'), asyncHandler(adminCtrl.getAdminOverview));
router.get('/admin/reports', requireAuth, requireRoles(...ADMIN_ROLES), asyncHandler(adminCtrl.generateReportData));
router.get('/admin/settings', requireAuth, requireRoles(...ADMIN_ROLES), asyncHandler(adminCtrl.getSettings));
router.patch('/admin/settings', requireAuth, requireRoles(...ADMIN_ROLES), asyncHandler(adminCtrl.updateSettings));
router.get('/admin/audit-logs', requireAuth, requireRoles(...ADMIN_ROLES), asyncHandler(adminCtrl.listAuditLogs));
router.get('/admin/staff', requireAuth, requireRoles(...ADMIN_ROLES), asyncHandler(adminCtrl.listStaffUsers));
router.post('/admin/staff', requireAuth, requireRoles(...ADMIN_ROLES), asyncHandler(adminCtrl.createStaffUser));
router.get('/admin/inquiries', requireAuth, requireRoles(...ADMIN_ROLES), asyncHandler(adminCtrl.listContactInquiries));

export default router;

