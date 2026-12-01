import MedicalRecord from '../models/MedicalRecord.js';
import LabReport from '../models/LabReport.js';
import PharmacyOrder from '../models/PharmacyOrder.js';
import Patient from '../models/Patient.js';
import Doctor from '../models/Doctor.js';
import Appointment from '../models/Appointment.js';
import Notification from '../models/Notification.js';
import { ADMIN_ROLES } from '../middleware/auth.js';
import { resolveLocalFilePath, saveProtectedFile } from '../services/storageService.js';
import { recordAudit } from '../utils/audit.js';

export async function listMedicalRecords(req, res) {
  const filter = {};
  if (req.user.role === 'patient') {
    const patient = await Patient.findOne({ userId: req.user._id });
    if (!patient) return res.json({ records: [] });
    filter.patientId = patient._id;
  } else if (req.user.role === 'doctor') {
    if (!req.query.patientId) {
      return res.status(400).json({ message: 'patientId is required for doctor lookup' });
    }
    const doctor = await Doctor.findOne({ userId: req.user._id });
    const hasApt = doctor && (await Appointment.exists({ doctorId: doctor._id, patientId: req.query.patientId }));
    if (!hasApt) return res.status(403).json({ message: 'Forbidden: patient not assigned to you' });
    const patient = await Patient.findById(req.query.patientId);
    if (!patient?.consentForDoctorAccess) {
      return res.status(403).json({ message: 'Patient has disabled doctor access to medical records' });
    }
    filter.patientId = req.query.patientId;
  } else if (ADMIN_ROLES.includes(req.user.role)) {
    if (req.query.patientId) filter.patientId = req.query.patientId;
  } else {
    return res.status(403).json({ message: 'Forbidden' });
  }

  const records = await MedicalRecord.find(filter).sort({ createdAt: -1 });
  res.json({ records });
}

export async function uploadMedicalRecord(req, res) {
  if (!req.file) return res.status(400).json({ message: 'Document file is required' });
  const patient = await Patient.findOne({ userId: req.user._id });
  if (!patient) return res.status(404).json({ message: 'Patient profile not found' });

  const saved = await saveProtectedFile(req.file, 'medical-records');
  const record = await MedicalRecord.create({
    patientId: patient._id,
    uploadedBy: req.user._id,
    category: req.body.category || 'uploaded_document',
    title: req.body.title || req.file.originalname,
    description: req.body.description || '',
    fileKey: saved.fileKey,
    originalName: saved.originalName,
    mimeType: saved.mimeType,
  });

  await recordAudit({ req, action: 'MEDICAL_RECORD_UPLOAD', resourceType: 'MedicalRecord', resourceId: record._id });
  res.status(201).json({ record });
}

// Protected file download: enforces strict ownership & RBAC (never public URLs)
export async function downloadProtectedFile(req, res) {
  const { key } = req.params;
  if (!key) return res.status(400).json({ message: 'File key required' });

  let authorized = ADMIN_ROLES.includes(req.user.role);
  let mimeType = 'application/octet-stream';
  let originalName = 'document';

  const record = await MedicalRecord.findOne({ fileKey: key }).populate('patientId');
  const report = !record ? await LabReport.findOne({ fileKey: key }).populate('patientId') : null;
  const rxOrder = !record && !report ? await PharmacyOrder.findOne({ prescriptionFileKey: key }).populate('patientId') : null;

  const target = record || report || rxOrder;
  if (!target) {
    return res.status(404).json({ message: 'Protected file record not found' });
  }

  if (target.mimeType) mimeType = target.mimeType;
  if (target.originalName) originalName = target.originalName;

  if (!authorized && target.patientId) {
    if (String(target.patientId.userId) === String(req.user._id)) {
      authorized = true;
    } else if (req.user.role === 'doctor') {
      const doctor = await Doctor.findOne({ userId: req.user._id });
      const hasApt = doctor && (await Appointment.exists({ doctorId: doctor._id, patientId: target.patientId._id }));
      if (hasApt && target.patientId.consentForDoctorAccess) authorized = true;
    } else if (req.user.role === 'lab_staff' && report) {
      authorized = true;
    } else if (req.user.role === 'pharmacy_staff' && rxOrder) {
      authorized = true;
    }
  }

  if (!authorized) {
    return res.status(403).json({ message: 'Forbidden: you do not have permission to access this medical file' });
  }

  await recordAudit({ req, action: 'PROTECTED_FILE_DOWNLOAD', resourceType: 'File', resourceId: key });

  const localPath = resolveLocalFilePath(key);
  if (!localPath) {
    return res.status(404).json({ message: 'File binary not found in protected storage' });
  }

  res.setHeader('Content-Type', mimeType);
  res.setHeader('Content-Disposition', `attachment; filename="${originalName}"`);
  res.sendFile(localPath);
}

export async function listNotifications(req, res) {
  const notifications = await Notification.find({ userId: req.user._id })
    .sort({ createdAt: -1 })
    .limit(30);
  const unreadCount = await Notification.countDocuments({ userId: req.user._id, isRead: false });
  res.json({ notifications, unreadCount });
}

export async function markAllNotificationsRead(req, res) {
  await Notification.updateMany({ userId: req.user._id, isRead: false }, { isRead: true });
  res.json({ message: 'All notifications marked as read' });
}

