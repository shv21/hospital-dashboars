import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import Doctor from '../models/Doctor.js';
import Patient from '../models/Patient.js';
import Appointment from '../models/Appointment.js';
import Service from '../models/Service.js';
import LabBooking from '../models/LabBooking.js';
import PharmacyOrder from '../models/PharmacyOrder.js';
import EquipmentRental from '../models/EquipmentRental.js';
import HomeCareRequest from '../models/HomeCareRequest.js';
import CorporatePackage from '../models/CorporatePackage.js';
import Payment from '../models/Payment.js';
import AuditLog from '../models/AuditLog.js';
import OrganizationSetting from '../models/OrganizationSetting.js';
import ContactInquiry from '../models/ContactInquiry.js';
import { generateReportPdf } from '../services/pdfService.js';
import { recordAudit } from '../utils/audit.js';

export async function getAdminOverview(req, res) {
  const today = new Date().toISOString().slice(0, 10);

  const [
    totalPatients,
    totalDoctors,
    activeDoctors,
    appointments,
    payments,
    diagnosticBookings,
    pharmacyOrders,
    homeCareRequests,
    equipmentRequests,
  ] = await Promise.all([
    Patient.countDocuments(),
    Doctor.countDocuments(),
    Doctor.countDocuments({ accountStatus: 'active' }),
    Appointment.find().select('date status feeAmount createdAt'),
    Payment.find().select('amount status entityType createdAt'),
    LabBooking.countDocuments(),
    PharmacyOrder.countDocuments(),
    HomeCareRequest.countDocuments(),
    EquipmentRental.countDocuments(),
  ]);

  const todaysAppointments = appointments.filter((a) => a.date === today && a.status !== 'cancelled').length;
  const pendingAppointments = appointments.filter((a) => a.status === 'pending').length;
  const completedAppointments = appointments.filter((a) => a.status === 'completed').length;
  const cancelledAppointments = appointments.filter((a) => a.status === 'cancelled').length;

  const totalRevenue = payments
    .filter((p) => p.status === 'paid')
    .reduce((sum, p) => sum + (p.amount || 0), 0);
  const pendingPayments = payments
    .filter((p) => p.status === 'pending')
    .reduce((sum, p) => sum + (p.amount || 0), 0);

  // Build monthly aggregation from actual database timestamps
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const monthlyMap = new Map();
  payments.forEach((p) => {
    const d = new Date(p.createdAt);
    const key = `${monthNames[d.getMonth()]} ${d.getFullYear()}`;
    const entry = monthlyMap.get(key) || { month: key, revenue: 0, appointments: 0, registrations: 0 };
    if (p.status === 'paid') entry.revenue += p.amount || 0;
    monthlyMap.set(key, entry);
  });
  appointments.forEach((a) => {
    const d = new Date(a.createdAt);
    const key = `${monthNames[d.getMonth()]} ${d.getFullYear()}`;
    const entry = monthlyMap.get(key) || { month: key, revenue: 0, appointments: 0, registrations: 0 };
    entry.appointments += 1;
    monthlyMap.set(key, entry);
  });

  const patientDocs = await Patient.find().select('createdAt');
  patientDocs.forEach((p) => {
    const d = new Date(p.createdAt);
    const key = `${monthNames[d.getMonth()]} ${d.getFullYear()}`;
    const entry = monthlyMap.get(key) || { month: key, revenue: 0, appointments: 0, registrations: 0 };
    entry.registrations += 1;
    monthlyMap.set(key, entry);
  });

  const serviceWiseBookings = [
    { service: 'Consultations', count: appointments.length },
    { service: 'Diagnostics', count: diagnosticBookings },
    { service: 'Pharmacy', count: pharmacyOrders },
    { service: 'Home Care', count: homeCareRequests },
    { service: 'Equipment', count: equipmentRequests },
  ];

  const paymentStats = ['paid', 'pending', 'failed', 'refunded'].map((st) => ({
    status: st.toUpperCase(),
    count: payments.filter((p) => p.status === st).length,
    amount: payments.filter((p) => p.status === st).reduce((s, p) => s + (p.amount || 0), 0),
  }));

  res.json({
    metrics: {
      totalPatients,
      totalDoctors,
      activeDoctors,
      todaysAppointments,
      pendingAppointments,
      completedAppointments,
      cancelledAppointments,
      totalRevenue,
      pendingPayments,
      diagnosticBookings,
      pharmacyOrders,
      homeCareRequests,
    },
    charts: {
      monthlyTrends: Array.from(monthlyMap.values()),
      serviceWiseBookings,
      paymentStats,
    },
  });
}

// Services Management
export async function listServices(req, res) {
  const filter = req.query.includeInactive === 'true' ? {} : { isActive: true };
  if (req.query.category) filter.category = req.query.category;
  const services = await Service.find(filter).sort({ createdAt: 1 });
  res.json({ services });
}

export async function createService(req, res) {
  const slug =
    req.body.slug ||
    `${String(req.body.name || 'service').toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString().slice(-4)}`;
  const service = await Service.create({ ...req.body, slug });
  res.status(201).json({ service });
}

export async function updateService(req, res) {
  const service = await Service.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!service) return res.status(404).json({ message: 'Service not found' });
  res.json({ service });
}

// Corporate Packages
export async function listCorporatePackages(req, res) {
  const filter = req.query.includeInactive === 'true' ? {} : { isActive: true };
  const packages = await CorporatePackage.find(filter).sort({ createdAt: 1 }).limit(Number(req.query.limit || 50));
  res.json({ packages });
}

export async function createCorporatePackage(req, res) {
  const pkg = await CorporatePackage.create(req.body);
  res.status(201).json({ package: pkg });
}

export async function updateCorporatePackage(req, res) {
  const pkg = await CorporatePackage.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!pkg) return res.status(404).json({ message: 'Package not found' });
  res.json({ package: pkg });
}

// Reports & CSV/PDF Export
export async function generateReportData(req, res) {
  const { type = 'appointments', format = 'json' } = req.query;
  let title = 'Platform Report';
  let columns = [];
  let rows = [];

  if (type === 'appointments' || type === 'daily_appointments' || type === 'monthly_appointments') {
    title = 'Appointments Report';
    columns = ['Code', 'Date', 'Slot', 'Doctor', 'Patient', 'Mode', 'Status', 'Payment', 'Fee'];
    const list = await Appointment.find()
      .populate('doctorId', 'fullName')
      .populate('patientId', 'fullName')
      .sort({ date: -1 });
    rows = list.map((a) => ({
      Code: a.appointmentCode,
      Date: a.date,
      Slot: a.timeSlot,
      Doctor: a.doctorId?.fullName || '',
      Patient: a.patientId?.fullName || '',
      Mode: a.consultationType,
      Status: a.status,
      Payment: a.paymentStatus,
      Fee: a.feeAmount,
    }));
  } else if (type === 'revenue') {
    title = 'Revenue & Payments Report';
    columns = ['Transaction', 'Service', 'Patient', 'Amount', 'Provider', 'Status', 'Date'];
    const list = await Payment.find().populate('patientId', 'fullName').sort({ createdAt: -1 });
    rows = list.map((p) => ({
      Transaction: p.transactionCode,
      Service: p.entityType,
      Patient: p.patientId?.fullName || '',
      Amount: p.amount,
      Provider: p.provider,
      Status: p.status,
      Date: new Date(p.createdAt).toISOString().slice(0, 10),
    }));
  } else if (type === 'doctor_performance') {
    title = 'Doctor Performance Report';
    columns = ['Doctor', 'Specialization', 'TotalAppointments', 'Completed', 'Revenue'];
    const docs = await Doctor.find();
    const apts = await Appointment.find();
    rows = docs.map((d) => {
      const docApts = apts.filter((a) => String(a.doctorId) === String(d._id));
      return {
        Doctor: d.fullName,
        Specialization: d.specialization,
        TotalAppointments: docApts.length,
        Completed: docApts.filter((a) => a.status === 'completed').length,
        Revenue: docApts.filter((a) => a.paymentStatus === 'paid').reduce((s, a) => s + (a.feeAmount || 0), 0),
      };
    });
  } else if (type === 'patient_registrations') {
    title = 'Patient Registrations Report';
    columns = ['Name', 'Email', 'Phone', 'Gender', 'RegisteredDate'];
    const list = await Patient.find().sort({ createdAt: -1 });
    rows = list.map((p) => ({
      Name: p.fullName,
      Email: p.email,
      Phone: p.phone,
      Gender: p.gender,
      RegisteredDate: new Date(p.createdAt).toISOString().slice(0, 10),
    }));
  } else if (type === 'pharmacy_sales') {
    title = 'Pharmacy Orders Report';
    columns = ['OrderCode', 'Patient', 'TotalAmount', 'RxRequired', 'Status', 'Payment'];
    const list = await PharmacyOrder.find().populate('patientId', 'fullName').sort({ createdAt: -1 });
    rows = list.map((o) => ({
      OrderCode: o.orderCode,
      Patient: o.patientId?.fullName || '',
      TotalAmount: o.totalAmount,
      RxRequired: o.requiresPrescription ? 'Yes' : 'No',
      Status: o.status,
      Payment: o.paymentStatus,
    }));
  } else if (type === 'diagnostic_bookings') {
    title = 'Diagnostic Bookings Report';
    columns = ['BookingCode', 'Test', 'Patient', 'Date', 'Collection', 'Status', 'Price'];
    const list = await LabBooking.find().populate('patientId', 'fullName').sort({ createdAt: -1 });
    rows = list.map((b) => ({
      BookingCode: b.bookingCode,
      Test: b.testName,
      Patient: b.patientId?.fullName || '',
      Date: b.preferredDate,
      Collection: b.collectionType,
      Status: b.status,
      Price: b.price,
    }));
  } else if (type === 'equipment_rentals') {
    title = 'Equipment Sales & Rentals Report';
    columns = ['Code', 'Equipment', 'Type', 'Plan', 'Amount', 'Status', 'Payment'];
    const list = await EquipmentRental.find().sort({ createdAt: -1 });
    rows = list.map((e) => ({
      Code: e.requestCode,
      Equipment: e.equipmentName,
      Type: e.orderType,
      Plan: e.rentalPlan,
      Amount: e.totalAmount,
      Status: e.status,
      Payment: e.paymentStatus,
    }));
  }

  if (format === 'csv') {
    const header = columns.join(',');
    const body = rows
      .map((r) =>
        columns
          .map((c) => `"${String(r[c] ?? '').replace(/"/g, '""')}"`)
          .join(',')
      )
      .join('\n');
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="${type}-report.csv"`);
    return res.send(`${header}\n${body}`);
  }

  if (format === 'pdf') {
    const pdfBuf = await generateReportPdf(title, columns, rows);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${type}-report.pdf"`);
    return res.send(pdfBuf);
  }

  res.json({ title, columns, rows });
}

// Settings, Staff, Audit Logs & Inquiries
export async function getSettings(req, res) {
  let settings = await OrganizationSetting.findOne({ key: 'default' });
  if (!settings) settings = await OrganizationSetting.create({ key: 'default' });
  res.json({ settings });
}

export async function updateSettings(req, res) {
  const settings = await OrganizationSetting.findOneAndUpdate(
    { key: 'default' },
    { ...req.body, updatedBy: req.user._id },
    { new: true, upsert: true }
  );
  await recordAudit({ req, action: 'SETTINGS_UPDATE', resourceType: 'OrganizationSetting', resourceId: settings._id });
  res.json({ settings });
}

export async function listAuditLogs(req, res) {
  const logs = await AuditLog.find()
    .populate('actorId', 'fullName email role')
    .sort({ createdAt: -1 })
    .limit(100);
  res.json({ logs });
}

export async function listStaffUsers(req, res) {
  const users = await User.find({
    role: { $in: ['super_admin', 'admin', 'lab_staff', 'pharmacy_staff', 'homecare_staff'] },
  }).sort({ createdAt: -1 });
  res.json({ users: users.map((u) => u.toSafeJSON()) });
}

export async function createStaffUser(req, res) {
  const { fullName, email, phone, role, password } = req.body;
  const existing = await User.findOne({ email: email.toLowerCase().trim() });
  if (existing) return res.status(409).json({ message: 'Email already exists' });
  const passwordHash = await bcrypt.hash(password || 'Staff@1234', 10);
  const user = await User.create({
    fullName,
    email: email.toLowerCase().trim(),
    phone: phone || '',
    role,
    passwordHash,
    isEmailVerified: true,
    consentAccepted: true,
  });
  await recordAudit({ req, action: 'STAFF_CREATE', resourceType: 'User', resourceId: user._id, details: { role } });
  res.status(201).json({ user: user.toSafeJSON() });
}

export async function listContactInquiries(req, res) {
  const inquiries = await ContactInquiry.find().sort({ createdAt: -1 }).limit(100);
  res.json({ inquiries });
}

export async function submitContactInquiry(req, res) {
  const inquiry = await ContactInquiry.create(req.body);
  res.status(201).json({ inquiry, message: 'Inquiry received' });
}

