import Patient from '../models/Patient.js';
import User from '../models/User.js';
import Doctor from '../models/Doctor.js';
import Appointment from '../models/Appointment.js';
import Payment from '../models/Payment.js';
import LabBooking from '../models/LabBooking.js';
import Prescription from '../models/Prescription.js';
import { ADMIN_ROLES } from '../middleware/auth.js';
import { recordAudit } from '../utils/audit.js';

export async function listPatients(req, res) {
  const { search, page = 1, limit = 50 } = req.query;
  const filter = {};
  if (search) {
    filter.$or = [
      { fullName: new RegExp(search, 'i') },
      { email: new RegExp(search, 'i') },
      { phone: new RegExp(search, 'i') },
    ];
  }
  const skip = (Number(page) - 1) * Number(limit);
  const [patients, total] = await Promise.all([
    Patient.find(filter).populate('userId', 'isActive lastLoginAt').sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
    Patient.countDocuments(filter),
  ]);
  res.json({ patients, total });
}

export async function getMyPatientProfile(req, res) {
  const patient = await Patient.findOne({ userId: req.user._id });
  if (!patient) return res.status(404).json({ message: 'Patient profile not found' });
  res.json({ patient });
}

export async function updateMyPatientProfile(req, res) {
  const patient = await Patient.findOne({ userId: req.user._id });
  if (!patient) return res.status(404).json({ message: 'Patient profile not found' });

  const allowed = [
    'fullName',
    'phone',
    'dateOfBirth',
    'gender',
    'bloodGroup',
    'addresses',
    'emergencyContact',
    'medicalHistorySummary',
    'allergies',
    'chronicConditions',
    'consentForDoctorAccess',
    'notificationPreferences',
  ];

  for (const field of allowed) {
    if (req.body[field] !== undefined) patient[field] = req.body[field];
  }
  await patient.save();

  if (req.body.fullName || req.body.phone) {
    await User.findByIdAndUpdate(req.user._id, {
      ...(req.body.fullName ? { fullName: req.body.fullName } : {}),
      ...(req.body.phone ? { phone: req.body.phone } : {}),
    });
  }

  res.json({ patient });
}

export async function requestAccountDeletion(req, res) {
  await User.findByIdAndUpdate(req.user._id, { deletionRequestedAt: new Date() });
  await recordAudit({
    req,
    action: 'DPDP_DELETION_REQUEST',
    resourceType: 'User',
    resourceId: req.user._id,
  });
  res.json({ message: 'Account deletion request recorded under DPDP Act compliance.' });
}

export async function getPatientById(req, res) {
  const patient = await Patient.findById(req.params.id).populate('userId', 'isActive email');
  if (!patient) return res.status(404).json({ message: 'Patient not found' });

  const isAdmin = ADMIN_ROLES.includes(req.user.role);
  const isSelf = String(patient.userId?._id || patient.userId) === String(req.user._id);
  let isAssignedDoctor = false;

  if (req.user.role === 'doctor') {
    const doctor = await Doctor.findOne({ userId: req.user._id });
    if (doctor) {
      const hasApt = await Appointment.exists({ doctorId: doctor._id, patientId: patient._id });
      isAssignedDoctor = Boolean(hasApt);
    }
  }

  if (!isAdmin && !isSelf && !isAssignedDoctor) {
    return res.status(403).json({ message: 'Forbidden: unauthorized patient record access' });
  }

  const [appointments, payments, labBookings, prescriptions] = await Promise.all([
    Appointment.find({ patientId: patient._id }).populate('doctorId', 'fullName specialization').sort({ date: -1 }),
    isAdmin || isSelf ? Payment.find({ patientId: patient._id }).sort({ createdAt: -1 }) : [],
    LabBooking.find({ patientId: patient._id }).sort({ createdAt: -1 }),
    Prescription.find({ patientId: patient._id }).populate('doctorId', 'fullName').sort({ createdAt: -1 }),
  ]);

  const patientData = patient.toObject();
  if (isAssignedDoctor && !isAdmin && !patient.consentForDoctorAccess) {
    patientData.medicalHistorySummary = 'Restricted by patient consent settings';
    patientData.allergies = [];
    patientData.chronicConditions = [];
  }

  await recordAudit({
    req,
    action: 'PATIENT_RECORD_VIEW',
    resourceType: 'Patient',
    resourceId: patient._id,
  });

  res.json({ patient: patientData, appointments, payments, labBookings, prescriptions });
}

export async function updatePatientAccountStatus(req, res) {
  const patient = await Patient.findById(req.params.id);
  if (!patient) return res.status(404).json({ message: 'Patient not found' });
  const isActive = Boolean(req.body.isActive);
  await User.findByIdAndUpdate(patient.userId, { isActive });
  await recordAudit({
    req,
    action: isActive ? 'PATIENT_ACTIVATE' : 'PATIENT_DEACTIVATE',
    resourceType: 'Patient',
    resourceId: patient._id,
  });
  res.json({ message: `Patient account ${isActive ? 'activated' : 'deactivated'}` });
}

