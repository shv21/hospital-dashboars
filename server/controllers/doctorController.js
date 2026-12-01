import bcrypt from 'bcryptjs';
import Doctor from '../models/Doctor.js';
import User from '../models/User.js';
import Appointment from '../models/Appointment.js';
import Patient from '../models/Patient.js';
import { ADMIN_ROLES } from '../middleware/auth.js';
import { recordAudit } from '../utils/audit.js';

function timeToMinutes(t) {
  const [hh, mm] = String(t).split(':').map(Number);
  return hh * 60 + mm;
}

function minutesToTime(m) {
  const hh = String(Math.floor(m / 60)).padStart(2, '0');
  const mm = String(m % 60).padStart(2, '0');
  return `${hh}:${mm}`;
}

function computeSlotsForDoctor(doctor, dateStr, bookedSlots = []) {
  if (!dateStr) return [];
  if ((doctor.blockedDates || []).includes(dateStr)) return [];

  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const day = dayNames[new Date(`${dateStr}T00:00:00`).getDay()];
  if (doctor.availableDays?.length && !doctor.availableDays.includes(day)) {
    return [];
  }

  const duration = doctor.slotDurationMinutes || 30;
  const breaks = (doctor.breaks || []).map((b) => ({
    start: timeToMinutes(b.start),
    end: timeToMinutes(b.end),
  }));

  const slots = [];
  for (const window of doctor.timeSlots || []) {
    const startMin = timeToMinutes(window.start);
    const endMin = timeToMinutes(window.end);
    for (let m = startMin; m + duration <= endMin; m += duration) {
      const inBreak = breaks.some((b) => m >= b.start && m < b.end);
      if (!inBreak) {
        const label = minutesToTime(m);
        slots.push({
          time: label,
          available: !bookedSlots.includes(label),
        });
      }
    }
  }
  return slots;
}

export async function listDoctors(req, res) {
  const { search, specialization, maxFee, status, limit = 50, page = 1 } = req.query;
  const filter = {};
  const isAdmin = req.user && ADMIN_ROLES.includes(req.user.role);

  if (!isAdmin) {
    filter.accountStatus = 'active';
  } else if (status) {
    filter.accountStatus = status;
  }

  if (specialization) filter.specialization = new RegExp(specialization, 'i');
  if (maxFee) filter.consultationFee = { $lte: Number(maxFee) };
  if (search) {
    filter.$or = [
      { fullName: new RegExp(search, 'i') },
      { specialization: new RegExp(search, 'i') },
      { qualifications: new RegExp(search, 'i') },
    ];
  }

  const skip = (Number(page) - 1) * Number(limit);
  const [doctors, total] = await Promise.all([
    Doctor.find(filter).sort({ createdAt: 1 }).skip(skip).limit(Number(limit)),
    Doctor.countDocuments(filter),
  ]);

  res.json({ doctors, total, page: Number(page) });
}

export async function getDoctorById(req, res) {
  const doctor = await Doctor.findById(req.params.id);
  if (!doctor) return res.status(404).json({ message: 'Doctor not found' });

  const date = req.query.date || new Date().toISOString().slice(0, 10);
  const booked = await Appointment.find({
    doctorId: doctor._id,
    date,
    status: { $in: ['pending', 'confirmed', 'rescheduled'] },
  }).select('timeSlot');

  const slots = computeSlotsForDoctor(
    doctor,
    date,
    booked.map((b) => b.timeSlot)
  );

  res.json({ doctor, date, slots });
}

export async function createDoctor(req, res) {
  const {
    fullName,
    email,
    phone,
    password,
    specialization,
    qualifications,
    experienceYears,
    bio,
    consultationFee,
    consultationModes,
    availableDays,
    timeSlots,
    slotDurationMinutes,
    profileImage,
  } = req.body;

  const existing = await User.findOne({ email: email.toLowerCase().trim() });
  if (existing) {
    return res.status(409).json({ message: 'Email already registered' });
  }

  const passwordHash = await bcrypt.hash(password || 'Doctor@1234', 10);
  const user = await User.create({
    fullName,
    email: email.toLowerCase().trim(),
    phone: phone || '',
    passwordHash,
    role: 'doctor',
    isEmailVerified: true,
    consentAccepted: true,
    consentAcceptedAt: new Date(),
  });

  const doctor = await Doctor.create({
    userId: user._id,
    fullName,
    specialization,
    qualifications,
    experienceYears: Number(experienceYears || 0),
    bio: bio || '',
    consultationFee: Number(consultationFee || 300),
    consultationModes: consultationModes?.length ? consultationModes : ['video', 'audio'],
    availableDays: availableDays?.length ? availableDays : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    timeSlots: timeSlots?.length ? timeSlots : [{ start: '09:00', end: '17:00' }],
    slotDurationMinutes: Number(slotDurationMinutes || 30),
    profileImage: profileImage || '',
    accountStatus: 'active',
  });

  await recordAudit({
    req,
    action: 'DOCTOR_CREATE',
    resourceType: 'Doctor',
    resourceId: doctor._id,
  });

  res.status(201).json({ doctor });
}

export async function updateDoctor(req, res) {
  const doctor = await Doctor.findById(req.params.id);
  if (!doctor) return res.status(404).json({ message: 'Doctor not found' });

  const isAdmin = ADMIN_ROLES.includes(req.user.role);
  const isOwner = String(doctor.userId) === String(req.user._id);
  if (!isAdmin && !isOwner) {
    return res.status(403).json({ message: 'Forbidden' });
  }

  const allowedShared = [
    'fullName',
    'specialization',
    'qualifications',
    'experienceYears',
    'bio',
    'consultationModes',
    'availableDays',
    'timeSlots',
    'slotDurationMinutes',
    'breaks',
    'blockedDates',
    'profileImage',
  ];

  for (const field of allowedShared) {
    if (req.body[field] !== undefined) doctor[field] = req.body[field];
  }

  if (isAdmin) {
    if (req.body.consultationFee !== undefined) {
      doctor.consultationFee = Number(req.body.consultationFee);
      doctor.pendingFeeApproval = null;
    }
    if (req.body.accountStatus !== undefined) {
      doctor.accountStatus = req.body.accountStatus;
      await User.findByIdAndUpdate(doctor.userId, { isActive: req.body.accountStatus === 'active' });
    }
    if (req.body.approvePendingFee && doctor.pendingFeeApproval !== null) {
      doctor.consultationFee = doctor.pendingFeeApproval;
      doctor.pendingFeeApproval = null;
    }
  } else if (req.body.consultationFee !== undefined && Number(req.body.consultationFee) !== doctor.consultationFee) {
    // Doctor fee update awaits admin approval
    doctor.pendingFeeApproval = Number(req.body.consultationFee);
  }

  await doctor.save();
  await recordAudit({ req, action: 'DOCTOR_UPDATE', resourceType: 'Doctor', resourceId: doctor._id });
  res.json({ doctor });
}

export async function deleteDoctor(req, res) {
  const doctor = await Doctor.findById(req.params.id);
  if (!doctor) return res.status(404).json({ message: 'Doctor not found' });

  doctor.accountStatus = 'inactive';
  await doctor.save();
  await User.findByIdAndUpdate(doctor.userId, { isActive: false });
  await recordAudit({ req, action: 'DOCTOR_DEACTIVATE', resourceType: 'Doctor', resourceId: doctor._id });

  res.json({ message: 'Doctor deactivated', doctor });
}

export async function getMyDoctorProfile(req, res) {
  const doctor = await Doctor.findOne({ userId: req.user._id });
  if (!doctor) return res.status(404).json({ message: 'Doctor profile not found' });
  res.json({ doctor });
}

export async function getMyDoctorStats(req, res) {
  const doctor = await Doctor.findOne({ userId: req.user._id });
  if (!doctor) return res.status(404).json({ message: 'Doctor profile not found' });

  const today = new Date().toISOString().slice(0, 10);
  const appointments = await Appointment.find({ doctorId: doctor._id });

  const todayAppointments = appointments.filter((a) => a.date === today && a.status !== 'cancelled').length;
  const upcomingAppointments = appointments.filter((a) => a.date >= today && ['pending', 'confirmed', 'rescheduled'].includes(a.status)).length;
  const completedConsultations = appointments.filter((a) => a.status === 'completed').length;
  const pendingRequests = appointments.filter((a) => a.status === 'pending').length;
  const totalPatients = new Set(appointments.map((a) => String(a.patientId))).size;
  const earnings = appointments
    .filter((a) => a.paymentStatus === 'paid' && a.status !== 'cancelled')
    .reduce((sum, a) => sum + (a.feeAmount || 0), 0);

  res.json({
    stats: {
      todayAppointments,
      upcomingAppointments,
      completedConsultations,
      pendingRequests,
      totalPatients,
      earnings,
    },
  });
}

export async function getMyDoctorPatients(req, res) {
  const doctor = await Doctor.findOne({ userId: req.user._id });
  if (!doctor) return res.status(404).json({ message: 'Doctor profile not found' });

  const appointments = await Appointment.find({ doctorId: doctor._id }).select('patientId');
  const patientIds = [...new Set(appointments.map((a) => String(a.patientId)))];
  const patients = await Patient.find({ _id: { $in: patientIds } });

  const sanitized = patients.map((p) => {
    const obj = p.toObject();
    if (!p.consentForDoctorAccess) {
      obj.medicalHistorySummary = 'Patient has restricted medical history access';
      obj.allergies = [];
      obj.chronicConditions = [];
    }
    return obj;
  });

  res.json({ patients: sanitized });
}

