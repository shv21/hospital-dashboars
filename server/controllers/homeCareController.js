import HomeCareRequest from '../models/HomeCareRequest.js';
import Patient from '../models/Patient.js';
import { ADMIN_ROLES } from '../middleware/auth.js';
import { generateCode } from '../utils/tokens.js';
import { notifyUser } from '../services/notificationService.js';

export async function createHomeCareRequest(req, res) {
  const { serviceType, requiredDate, preferredTime, address, patientConditionNotes } = req.body;
  const patient = await Patient.findOne({ userId: req.user._id });
  if (!patient) return res.status(404).json({ message: 'Patient profile not found' });

  const feeMap = {
    'Home Nursing Visit': 800,
    'Post-Operative Home Nursing': 1000,
    'Elder Care & Vitals Monitoring': 700,
    'Physiotherapy at Home': 900,
  };

  const request = await HomeCareRequest.create({
    requestCode: generateCode('HMC'),
    patientId: patient._id,
    serviceType,
    requiredDate,
    preferredTime: preferredTime || '10:00 AM',
    address,
    patientConditionNotes: patientConditionNotes || '',
    feeAmount: feeMap[serviceType] || 800,
  });

  await notifyUser({
    userId: patient.userId,
    title: 'Home Care Request Received',
    message: `Request ${request.requestCode} for ${serviceType} on ${requiredDate} has been logged.`,
    type: 'home_care',
    entityType: 'home_care',
    entityId: request._id,
  });

  res.status(201).json({ request });
}

export async function listHomeCareRequests(req, res) {
  const filter = {};
  if (req.user.role === 'patient') {
    const patient = await Patient.findOne({ userId: req.user._id });
    if (!patient) return res.json({ requests: [] });
    filter.patientId = patient._id;
  } else if (req.user.role === 'homecare_staff') {
    filter.assignedStaffId = req.user._id;
  } else if (!ADMIN_ROLES.includes(req.user.role)) {
    return res.status(403).json({ message: 'Forbidden' });
  }

  const requests = await HomeCareRequest.find(filter)
    .populate('patientId', 'fullName phone email userId')
    .populate('assignedStaffId', 'fullName phone email')
    .sort({ createdAt: -1 });
  res.json({ requests });
}

export async function updateHomeCareRequest(req, res) {
  const request = await HomeCareRequest.findById(req.params.id).populate('patientId');
  if (!request) return res.status(404).json({ message: 'Home care request not found' });

  const { status, assignedStaffId, feeAmount } = req.body;
  if (status) request.status = status;
  if (assignedStaffId !== undefined) {
    request.assignedStaffId = assignedStaffId || null;
    if (assignedStaffId && request.status === 'pending') request.status = 'assigned';
  }
  if (feeAmount !== undefined && ADMIN_ROLES.includes(req.user.role)) {
    request.feeAmount = Number(feeAmount);
  }
  await request.save();

  if (request.patientId?.userId) {
    await notifyUser({
      userId: request.patientId.userId,
      title: 'Home Care Status Updated',
      message: `Home care request ${request.requestCode} is now ${request.status.replace(/_/g, ' ')}.`,
      type: 'home_care',
      entityType: 'home_care',
      entityId: request._id,
    });
  }

  res.json({ request });
}

