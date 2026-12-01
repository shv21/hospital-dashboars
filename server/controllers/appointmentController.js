import Appointment from '../models/Appointment.js';
import Doctor from '../models/Doctor.js';
import Patient from '../models/Patient.js';
import { ADMIN_ROLES } from '../middleware/auth.js';
import { generateCode } from '../utils/tokens.js';
import { notifyUser, getSocketIO } from '../services/notificationService.js';
import { recordAudit } from '../utils/audit.js';

export async function createAppointment(req, res) {
  const { doctorId, consultationType, date, timeSlot, reason, patientId: bodyPatientId } = req.body;

  const doctor = await Doctor.findById(doctorId);
  if (!doctor || doctor.accountStatus !== 'active') {
    return res.status(404).json({ message: 'Selected doctor is not currently active' });
  }

  if ((doctor.blockedDates || []).includes(date)) {
    return res.status(400).json({ message: 'Doctor is unavailable on the selected date' });
  }

  let patient;
  if (ADMIN_ROLES.includes(req.user.role) && bodyPatientId) {
    patient = await Patient.findById(bodyPatientId);
  } else {
    patient = await Patient.findOne({ userId: req.user._id });
  }
  if (!patient) {
    return res.status(404).json({ message: 'Patient profile not found' });
  }

  const conflict = await Appointment.findOne({
    doctorId: doctor._id,
    date,
    timeSlot,
    status: { $in: ['pending', 'confirmed', 'rescheduled'] },
  });
  if (conflict) {
    return res.status(409).json({ message: 'This time slot is already booked. Please pick another slot.' });
  }

  const appointment = await Appointment.create({
    appointmentCode: generateCode('APT'),
    patientId: patient._id,
    doctorId: doctor._id,
    consultationType: consultationType || 'video',
    date,
    timeSlot,
    reason,
    status: 'pending',
    paymentStatus: doctor.consultationFee > 0 ? 'pending' : 'not_required',
    feeAmount: doctor.consultationFee,
    roomId: `room_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
  });

  await notifyUser({
    userId: doctor.userId,
    title: 'New Appointment Request',
    message: `${patient.fullName} requested a ${consultationType || 'video'} consultation on ${date} at ${timeSlot}.`,
    type: 'appointment',
    entityType: 'appointment',
    entityId: appointment._id,
  });

  await notifyUser({
    userId: patient.userId,
    email: patient.email,
    phone: patient.phone,
    title: 'Appointment Booked',
    message: `Booking ${appointment.appointmentCode} with ${doctor.fullName} on ${date} at ${timeSlot} is pending confirmation.`,
    type: 'appointment',
    entityType: 'appointment',
    entityId: appointment._id,
    sendExternal: true,
  });

  await recordAudit({
    req,
    action: 'APPOINTMENT_CREATE',
    resourceType: 'Appointment',
    resourceId: appointment._id,
  });

  const populated = await Appointment.findById(appointment._id)
    .populate('doctorId', 'fullName specialization qualifications consultationFee')
    .populate('patientId', 'fullName email phone');

  res.status(201).json({ appointment: populated });
}

export async function listAppointments(req, res) {
  const { status, date, page = 1, limit = 50 } = req.query;
  const filter = {};
  if (status) filter.status = status;
  if (date) filter.date = date;

  if (req.user.role === 'patient') {
    const patient = await Patient.findOne({ userId: req.user._id });
    if (!patient) return res.json({ appointments: [], total: 0 });
    filter.patientId = patient._id;
  } else if (req.user.role === 'doctor') {
    const doctor = await Doctor.findOne({ userId: req.user._id });
    if (!doctor) return res.json({ appointments: [], total: 0 });
    filter.doctorId = doctor._id;
  } else if (!ADMIN_ROLES.includes(req.user.role)) {
    return res.status(403).json({ message: 'Forbidden' });
  }

  const skip = (Number(page) - 1) * Number(limit);
  const [appointments, total] = await Promise.all([
    Appointment.find(filter)
      .populate('doctorId', 'fullName specialization qualifications consultationFee userId')
      .populate('patientId', 'fullName email phone gender userId')
      .sort({ date: -1, timeSlot: 1 })
      .skip(skip)
      .limit(Number(limit)),
    Appointment.countDocuments(filter),
  ]);

  res.json({ appointments, total });
}

export async function getAppointmentById(req, res) {
  const apt = await Appointment.findById(req.params.id)
    .populate('doctorId', 'fullName specialization qualifications consultationFee userId')
    .populate('patientId', 'fullName email phone gender medicalHistorySummary userId');
  if (!apt) return res.status(404).json({ message: 'Appointment not found' });

  const isAdmin = ADMIN_ROLES.includes(req.user.role);
  const isPatient = String(apt.patientId?.userId) === String(req.user._id);
  const isDoctor = String(apt.doctorId?.userId) === String(req.user._id);

  if (!isAdmin && !isPatient && !isDoctor) {
    return res.status(403).json({ message: 'Forbidden: you are not a participant in this appointment' });
  }
  res.json({ appointment: apt });
}

export async function updateAppointment(req, res) {
  const apt = await Appointment.findById(req.params.id)
    .populate('doctorId')
    .populate('patientId');
  if (!apt) return res.status(404).json({ message: 'Appointment not found' });

  const isAdmin = ADMIN_ROLES.includes(req.user.role);
  const isPatient = String(apt.patientId?.userId) === String(req.user._id);
  const isDoctor = String(apt.doctorId?.userId) === String(req.user._id);
  if (!isAdmin && !isPatient && !isDoctor) {
    return res.status(403).json({ message: 'Forbidden' });
  }

  const { status, date, timeSlot, doctorId, consultationNotes } = req.body;

  if (isPatient && !isAdmin && !isDoctor) {
    // Patients may only cancel or reschedule their own pending/confirmed appointment
    if (status && status !== 'cancelled' && status !== 'rescheduled') {
      return res.status(403).json({ message: 'Patients can only cancel or reschedule appointments' });
    }
  }

  if (doctorId && isAdmin && String(doctorId) !== String(apt.doctorId._id)) {
    const newDoc = await Doctor.findById(doctorId);
    if (!newDoc) return res.status(404).json({ message: 'Assigned doctor not found' });
    apt.doctorId = newDoc._id;
    apt.feeAmount = newDoc.consultationFee;
  }

  if ((date && date !== apt.date) || (timeSlot && timeSlot !== apt.timeSlot)) {
    const targetDate = date || apt.date;
    const targetSlot = timeSlot || apt.timeSlot;
    const targetDoc = doctorId || apt.doctorId._id;
    const conflict = await Appointment.findOne({
      _id: { $ne: apt._id },
      doctorId: targetDoc,
      date: targetDate,
      timeSlot: targetSlot,
      status: { $in: ['pending', 'confirmed', 'rescheduled'] },
    });
    if (conflict) {
      return res.status(409).json({ message: 'Target time slot is already occupied' });
    }
    apt.date = targetDate;
    apt.timeSlot = targetSlot;
    if (!status) apt.status = 'rescheduled';
  }

  if (status) apt.status = status;
  if (consultationNotes !== undefined && (isDoctor || isAdmin)) {
    apt.consultationNotes = consultationNotes;
  }

  await apt.save();

  const updated = await Appointment.findById(apt._id)
    .populate('doctorId', 'fullName specialization qualifications consultationFee userId')
    .populate('patientId', 'fullName email phone userId');

  const io = getSocketIO();
  if (io) {
    io.to(`user:${updated.patientId.userId}`).emit('appointment:updated', updated);
    io.to(`user:${updated.doctorId.userId}`).emit('appointment:updated', updated);
  }

  await notifyUser({
    userId: updated.patientId.userId,
    email: updated.patientId.email,
    title: `Appointment ${updated.status.toUpperCase()}`,
    message: `Your appointment ${updated.appointmentCode} with ${updated.doctorId.fullName} is now ${updated.status}.`,
    type: 'appointment',
    entityType: 'appointment',
    entityId: updated._id,
    sendExternal: true,
  });

  await recordAudit({ req, action: 'APPOINTMENT_UPDATE', resourceType: 'Appointment', resourceId: apt._id, details: { status: apt.status } });

  res.json({ appointment: updated });
}

export async function cancelAppointment(req, res) {
  req.body = { status: 'cancelled' };
  return updateAppointment(req, res);
}

export async function postAppointmentChat(req, res) {
  const apt = await Appointment.findById(req.params.id)
    .populate('doctorId', 'userId fullName')
    .populate('patientId', 'userId fullName');
  if (!apt) return res.status(404).json({ message: 'Appointment not found' });

  const isPatient = String(apt.patientId?.userId) === String(req.user._id);
  const isDoctor = String(apt.doctorId?.userId) === String(req.user._id);
  if (!isPatient && !isDoctor && !ADMIN_ROLES.includes(req.user.role)) {
    return res.status(403).json({ message: 'Unauthorized for consultation chat' });
  }

  const msg = {
    senderId: req.user._id,
    senderName: req.user.fullName,
    senderRole: req.user.role,
    text: String(req.body.text || '').trim(),
    timestamp: new Date(),
  };
  if (!msg.text) return res.status(400).json({ message: 'Message cannot be empty' });

  apt.chatMessages.push(msg);
  await apt.save();

  const savedMsg = apt.chatMessages[apt.chatMessages.length - 1];
  const io = getSocketIO();
  if (io) {
    io.to(`consultation:${apt.roomId}`).emit('consultation:chat', savedMsg);
  }

  res.status(201).json({ message: savedMsg });
}

