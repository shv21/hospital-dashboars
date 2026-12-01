import DiagnosticTest from '../models/DiagnosticTest.js';
import LabBooking from '../models/LabBooking.js';
import LabReport from '../models/LabReport.js';
import Patient from '../models/Patient.js';
import MedicalRecord from '../models/MedicalRecord.js';
import { ADMIN_ROLES } from '../middleware/auth.js';
import { generateCode } from '../utils/tokens.js';
import { saveProtectedFile } from '../services/storageService.js';
import { notifyUser } from '../services/notificationService.js';
import { recordAudit } from '../utils/audit.js';

export async function listTests(req, res) {
  const { search, category, includeInactive, limit = 50 } = req.query;
  const filter = {};
  const isStaff = req.user && [...ADMIN_ROLES, 'lab_staff'].includes(req.user.role);
  if (!isStaff || includeInactive !== 'true') filter.isActive = true;
  if (category) filter.category = new RegExp(category, 'i');
  if (search) {
    filter.$or = [{ name: new RegExp(search, 'i') }, { category: new RegExp(search, 'i') }];
  }
  const tests = await DiagnosticTest.find(filter).sort({ createdAt: 1 }).limit(Number(limit));
  res.json({ tests });
}

export async function createTest(req, res) {
  const test = await DiagnosticTest.create(req.body);
  res.status(201).json({ test });
}

export async function updateTest(req, res) {
  const test = await DiagnosticTest.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!test) return res.status(404).json({ message: 'Diagnostic test not found' });
  res.json({ test });
}

export async function createLabBooking(req, res) {
  const { testId, preferredDate, preferredSlot, collectionType, address, notes } = req.body;
  const test = await DiagnosticTest.findById(testId);
  if (!test || !test.isActive) return res.status(404).json({ message: 'Diagnostic test not found' });

  const patient = await Patient.findOne({ userId: req.user._id });
  if (!patient) return res.status(404).json({ message: 'Patient profile not found' });

  const booking = await LabBooking.create({
    bookingCode: generateCode('LAB'),
    patientId: patient._id,
    testId: test._id,
    testName: test.name,
    price: test.price,
    preferredDate,
    preferredSlot: preferredSlot || '09:00 AM - 11:00 AM',
    collectionType: collectionType || 'lab_visit',
    address: address || patient.addresses?.[0]?.line1 || '',
    notes: notes || '',
  });

  await notifyUser({
    userId: patient.userId,
    email: patient.email,
    title: 'Diagnostic Booking Created',
    message: `Lab booking ${booking.bookingCode} for ${test.name} on ${preferredDate} is pending.`,
    type: 'diagnostic',
    entityType: 'lab_booking',
    entityId: booking._id,
  });

  res.status(201).json({ booking });
}

export async function listLabBookings(req, res) {
  const filter = {};
  if (req.user.role === 'patient') {
    const patient = await Patient.findOne({ userId: req.user._id });
    if (!patient) return res.json({ bookings: [] });
    filter.patientId = patient._id;
  } else if (![...ADMIN_ROLES, 'lab_staff'].includes(req.user.role)) {
    return res.status(403).json({ message: 'Forbidden' });
  }

  const bookings = await LabBooking.find(filter)
    .populate('patientId', 'fullName phone email userId')
    .populate('assignedStaffId', 'fullName email')
    .sort({ createdAt: -1 });

  const bookingIds = bookings.map((b) => b._id);
  const reports = await LabReport.find({ bookingId: { $in: bookingIds } });
  const reportMap = new Map(reports.map((r) => [String(r.bookingId), r]));

  const enriched = bookings.map((b) => ({
    ...b.toObject(),
    report: reportMap.get(String(b._id)) || null,
  }));

  res.json({ bookings: enriched });
}

export async function updateLabBooking(req, res) {
  const booking = await LabBooking.findById(req.params.id).populate('patientId');
  if (!booking) return res.status(404).json({ message: 'Lab booking not found' });

  const { status, assignedStaffId, notes } = req.body;
  if (status) booking.status = status;
  if (assignedStaffId !== undefined) booking.assignedStaffId = assignedStaffId || null;
  if (notes !== undefined) booking.notes = notes;
  await booking.save();

  if (booking.patientId?.userId) {
    await notifyUser({
      userId: booking.patientId.userId,
      title: 'Diagnostic Booking Updated',
      message: `Booking ${booking.bookingCode} (${booking.testName}) is now ${booking.status.replace(/_/g, ' ')}.`,
      type: 'diagnostic',
      entityType: 'lab_booking',
      entityId: booking._id,
    });
  }

  res.json({ booking });
}

export async function uploadLabReport(req, res) {
  const booking = await LabBooking.findById(req.params.id).populate('patientId');
  if (!booking) return res.status(404).json({ message: 'Lab booking not found' });
  if (!req.file) return res.status(400).json({ message: 'Report file is required' });

  const saved = await saveProtectedFile(req.file, 'lab-reports');

  const report = await LabReport.findOneAndUpdate(
    { bookingId: booking._id },
    {
      bookingId: booking._id,
      patientId: booking.patientId._id,
      uploadedBy: req.user._id,
      title: req.body.title || `${booking.testName} Report`,
      summary: req.body.summary || '',
      fileKey: saved.fileKey,
      originalName: saved.originalName,
      mimeType: saved.mimeType,
    },
    { upsert: true, new: true }
  );

  await MedicalRecord.create({
    patientId: booking.patientId._id,
    uploadedBy: req.user._id,
    category: 'lab_report',
    title: report.title,
    description: report.summary,
    fileKey: saved.fileKey,
    originalName: saved.originalName,
    mimeType: saved.mimeType,
  });

  booking.status = 'report_ready';
  await booking.save();

  await notifyUser({
    userId: booking.patientId.userId,
    email: booking.patientId.email,
    title: 'Lab Report Ready',
    message: `Your diagnostic report for ${booking.testName} (${booking.bookingCode}) is ready to download.`,
    type: 'diagnostic',
    entityType: 'lab_report',
    entityId: report._id,
    sendExternal: true,
  });

  await recordAudit({ req, action: 'LAB_REPORT_UPLOAD', resourceType: 'LabReport', resourceId: report._id });
  res.status(201).json({ report, booking });
}

