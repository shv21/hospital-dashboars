import Prescription from '../models/Prescription.js';
import Appointment from '../models/Appointment.js';
import Doctor from '../models/Doctor.js';
import Patient from '../models/Patient.js';
import { ADMIN_ROLES } from '../middleware/auth.js';
import { generateCode } from '../utils/tokens.js';
import { generatePrescriptionPdf } from '../services/pdfService.js';
import { notifyUser } from '../services/notificationService.js';
import { recordAudit } from '../utils/audit.js';

export async function createPrescription(req, res) {
  const { appointmentId, diagnosis, medications, advice, followUpDate } = req.body;
  const doctor = await Doctor.findOne({ userId: req.user._id });
  if (!doctor) return res.status(403).json({ message: 'Doctor profile required' });

  const apt = await Appointment.findById(appointmentId).populate('patientId');
  if (!apt) return res.status(404).json({ message: 'Appointment not found' });
  if (String(apt.doctorId) !== String(doctor._id)) {
    return res.status(403).json({ message: 'Forbidden: appointment belongs to another doctor' });
  }

  const rx = await Prescription.create({
    prescriptionCode: generateCode('RX'),
    appointmentId: apt._id,
    doctorId: doctor._id,
    patientId: apt.patientId._id,
    diagnosis,
    medications,
    advice: advice || '',
    followUpDate: followUpDate || '',
  });

  await notifyUser({
    userId: apt.patientId.userId,
    email: apt.patientId.email,
    title: 'New Prescription Issued',
    message: `${doctor.fullName} issued prescription ${rx.prescriptionCode}. You can download the PDF from your Medical Records.`,
    type: 'prescription',
    entityType: 'prescription',
    entityId: rx._id,
    sendExternal: true,
  });

  await recordAudit({ req, action: 'PRESCRIPTION_CREATE', resourceType: 'Prescription', resourceId: rx._id });
  res.status(201).json({ prescription: rx });
}

export async function listPrescriptions(req, res) {
  const filter = {};
  if (req.user.role === 'patient') {
    const patient = await Patient.findOne({ userId: req.user._id });
    if (!patient) return res.json({ prescriptions: [] });
    filter.patientId = patient._id;
  } else if (req.user.role === 'doctor') {
    const doctor = await Doctor.findOne({ userId: req.user._id });
    if (!doctor) return res.json({ prescriptions: [] });
    filter.doctorId = doctor._id;
  } else if (!ADMIN_ROLES.includes(req.user.role)) {
    return res.status(403).json({ message: 'Forbidden' });
  }

  const prescriptions = await Prescription.find(filter)
    .populate('doctorId', 'fullName specialization qualifications')
    .populate('patientId', 'fullName gender phone')
    .sort({ createdAt: -1 });
  res.json({ prescriptions });
}

export async function downloadPrescriptionPdf(req, res) {
  const rx = await Prescription.findById(req.params.id)
    .populate('doctorId')
    .populate('patientId');
  if (!rx) return res.status(404).json({ message: 'Prescription not found' });

  const isAdmin = ADMIN_ROLES.includes(req.user.role);
  const isPatient = String(rx.patientId?.userId) === String(req.user._id);
  const isDoctor = String(rx.doctorId?.userId) === String(req.user._id);

  if (!isAdmin && !isPatient && !isDoctor) {
    return res.status(403).json({ message: 'Forbidden' });
  }

  const pdfBuffer = await generatePrescriptionPdf(rx, rx.doctorId, rx.patientId);
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${rx.prescriptionCode}.pdf"`);
  res.send(pdfBuffer);
}

