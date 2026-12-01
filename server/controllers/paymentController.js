import Payment from '../models/Payment.js';
import Patient from '../models/Patient.js';
import Appointment from '../models/Appointment.js';
import LabBooking from '../models/LabBooking.js';
import PharmacyOrder from '../models/PharmacyOrder.js';
import EquipmentRental from '../models/EquipmentRental.js';
import HomeCareRequest from '../models/HomeCareRequest.js';
import { ADMIN_ROLES } from '../middleware/auth.js';
import { generateCode } from '../utils/tokens.js';
import { createPaymentOrder, verifyRazorpaySignature } from '../services/paymentService.js';
import { notifyUser } from '../services/notificationService.js';
import { recordAudit } from '../utils/audit.js';

async function resolveEntity(entityType, entityId) {
  switch (entityType) {
    case 'appointment':
      return { model: Appointment, doc: await Appointment.findById(entityId), amountField: 'feeAmount' };
    case 'lab_booking':
      return { model: LabBooking, doc: await LabBooking.findById(entityId), amountField: 'price' };
    case 'pharmacy_order':
      return { model: PharmacyOrder, doc: await PharmacyOrder.findById(entityId), amountField: 'totalAmount' };
    case 'equipment':
      return { model: EquipmentRental, doc: await EquipmentRental.findById(entityId), amountField: 'totalAmount' };
    case 'home_care':
      return { model: HomeCareRequest, doc: await HomeCareRequest.findById(entityId), amountField: 'feeAmount' };
    default:
      return null;
  }
}

export async function createOrder(req, res) {
  const { entityType, entityId } = req.body;
  const resolved = await resolveEntity(entityType, entityId);
  if (!resolved || !resolved.doc) {
    return res.status(404).json({ message: 'Target booking/order not found' });
  }

  const patient = await Patient.findById(resolved.doc.patientId);
  if (!patient) return res.status(404).json({ message: 'Patient record not found' });

  if (req.user.role === 'patient' && String(patient.userId) !== String(req.user._id)) {
    return res.status(403).json({ message: 'Forbidden' });
  }

  const amount = Number(resolved.doc[resolved.amountField] || 0);
  const txnCode = generateCode('PAY');
  const gatewayOrder = await createPaymentOrder({
    amountInInr: amount,
    receipt: txnCode,
    notes: { entityType, entityId: String(entityId) },
  });

  const payment = await Payment.create({
    transactionCode: txnCode,
    userId: req.user._id,
    patientId: patient._id,
    entityType,
    entityId,
    amount,
    provider: gatewayOrder.provider,
    razorpayOrderId: gatewayOrder.orderId,
    status: 'pending',
  });

  res.status(201).json({
    payment,
    order: gatewayOrder,
  });
}

export async function verifyPayment(req, res) {
  const { paymentId: dbPaymentId, razorpayOrderId, razorpayPaymentId, razorpaySignature } = req.body;
  const payment = await Payment.findById(dbPaymentId);
  if (!payment) return res.status(404).json({ message: 'Payment record not found' });

  if (req.user.role === 'patient' && String(payment.userId) !== String(req.user._id)) {
    return res.status(403).json({ message: 'Forbidden' });
  }

  const isValid = verifyRazorpaySignature({
    orderId: razorpayOrderId || payment.razorpayOrderId,
    paymentId: razorpayPaymentId || `pay_test_${Date.now()}`,
    signature: razorpaySignature || '',
    provider: payment.provider,
  });

  if (!isValid) {
    payment.status = 'failed';
    await payment.save();
    return res.status(400).json({ message: 'Payment signature verification failed' });
  }

  payment.razorpayPaymentId = razorpayPaymentId || `pay_test_${Date.now()}`;
  payment.razorpaySignature = razorpaySignature || 'test_verified';
  payment.status = 'paid';
  await payment.save();

  const resolved = await resolveEntity(payment.entityType, payment.entityId);
  if (resolved?.doc) {
    resolved.doc.paymentStatus = 'paid';
    await resolved.doc.save();
  }

  await notifyUser({
    userId: payment.userId,
    title: 'Payment Confirmed',
    message: `Payment ${payment.transactionCode} of ₹${payment.amount} succeeded.`,
    type: 'payment',
    entityType: payment.entityType,
    entityId: payment.entityId,
  });

  await recordAudit({ req, action: 'PAYMENT_VERIFIED', resourceType: 'Payment', resourceId: payment._id });
  res.json({ payment });
}

export async function listPaymentHistory(req, res) {
  const filter = {};
  if (req.user.role === 'patient') {
    const patient = await Patient.findOne({ userId: req.user._id });
    if (!patient) return res.json({ payments: [] });
    filter.patientId = patient._id;
  } else if (!ADMIN_ROLES.includes(req.user.role)) {
    return res.status(403).json({ message: 'Forbidden' });
  }
  if (req.query.status) filter.status = req.query.status;

  const payments = await Payment.find(filter)
    .populate('patientId', 'fullName email phone')
    .sort({ createdAt: -1 });
  res.json({ payments });
}

export async function refundPayment(req, res) {
  const payment = await Payment.findById(req.params.id);
  if (!payment) return res.status(404).json({ message: 'Payment not found' });
  if (payment.status !== 'paid') {
    return res.status(400).json({ message: 'Only paid transactions can be refunded' });
  }
  payment.status = 'refunded';
  payment.refundReason = req.body.reason || 'Admin initiated refund';
  await payment.save();

  const resolved = await resolveEntity(payment.entityType, payment.entityId);
  if (resolved?.doc) {
    resolved.doc.paymentStatus = 'refunded';
    await resolved.doc.save();
  }

  await recordAudit({ req, action: 'PAYMENT_REFUND', resourceType: 'Payment', resourceId: payment._id });
  res.json({ payment });
}

