import Medicine from '../models/Medicine.js';
import PharmacyOrder from '../models/PharmacyOrder.js';
import Patient from '../models/Patient.js';
import { ADMIN_ROLES } from '../middleware/auth.js';
import { generateCode } from '../utils/tokens.js';
import { saveProtectedFile } from '../services/storageService.js';
import { notifyUser } from '../services/notificationService.js';
import { recordAudit } from '../utils/audit.js';

export async function listMedicines(req, res) {
  const { search, category, lowStockOnly, includeInactive, limit = 100 } = req.query;
  const filter = {};
  const isStaff = req.user && [...ADMIN_ROLES, 'pharmacy_staff'].includes(req.user.role);
  if (!isStaff || includeInactive !== 'true') filter.isActive = true;
  if (category) filter.category = new RegExp(category, 'i');
  if (search) {
    filter.$or = [
      { name: new RegExp(search, 'i') },
      { brand: new RegExp(search, 'i') },
      { composition: new RegExp(search, 'i') },
    ];
  }

  let medicines = await Medicine.find(filter).sort({ name: 1 }).limit(Number(limit));
  if (lowStockOnly === 'true') {
    medicines = medicines.filter((m) => m.stockQuantity <= m.lowStockThreshold);
  }
  res.json({ medicines });
}

export async function createMedicine(req, res) {
  const med = await Medicine.create(req.body);
  res.status(201).json({ medicine: med });
}

export async function updateMedicine(req, res) {
  const med = await Medicine.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!med) return res.status(404).json({ message: 'Medicine not found' });
  res.json({ medicine: med });
}

export async function createPharmacyOrder(req, res) {
  let items = req.body.items;
  if (typeof items === 'string') {
    items = JSON.parse(items);
  }
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ message: 'Order must contain at least one medicine' });
  }

  const patient = await Patient.findOne({ userId: req.user._id });
  if (!patient) return res.status(404).json({ message: 'Patient profile not found' });

  const resolvedItems = [];
  let totalAmount = 0;
  let requiresPrescription = false;

  for (const entry of items) {
    const med = await Medicine.findById(entry.medicineId);
    if (!med || !med.isActive) {
      return res.status(404).json({ message: 'One or more medicines are unavailable' });
    }
    const qty = Number(entry.quantity || 1);
    if (med.stockQuantity < qty) {
      return res.status(400).json({ message: `Insufficient stock for ${med.name}` });
    }
    if (med.requiresPrescription) requiresPrescription = true;
    totalAmount += med.price * qty;
    resolvedItems.push({
      medicineId: med._id,
      name: med.name,
      quantity: qty,
      unitPrice: med.price,
      requiresPrescription: med.requiresPrescription,
    });
  }

  let prescriptionFileKey = '';
  if (requiresPrescription) {
    if (!req.file) {
      return res.status(400).json({
        message: 'Prescription upload is mandatory for prescription-required medicines',
      });
    }
    const saved = await saveProtectedFile(req.file, 'pharmacy-prescriptions');
    prescriptionFileKey = saved.fileKey;
  } else if (req.file) {
    const saved = await saveProtectedFile(req.file, 'pharmacy-prescriptions');
    prescriptionFileKey = saved.fileKey;
  }

  // Decrement stock
  for (const item of resolvedItems) {
    await Medicine.findByIdAndUpdate(item.medicineId, { $inc: { stockQuantity: -item.quantity } });
  }

  const order = await PharmacyOrder.create({
    orderCode: generateCode('PHM'),
    patientId: patient._id,
    items: resolvedItems,
    totalAmount,
    requiresPrescription,
    prescriptionFileKey,
    prescriptionVerified: !requiresPrescription,
    shippingAddress: req.body.shippingAddress || patient.addresses?.[0]?.line1 || 'Dantewada',
    status: requiresPrescription ? 'pending' : 'processing',
  });

  await notifyUser({
    userId: patient.userId,
    email: patient.email,
    title: 'Pharmacy Order Placed',
    message: `Order ${order.orderCode} (₹${totalAmount}) has been placed.${
      requiresPrescription ? ' Awaiting pharmacist prescription verification.' : ''
    }`,
    type: 'pharmacy',
    entityType: 'pharmacy_order',
    entityId: order._id,
  });

  res.status(201).json({ order });
}

export async function listPharmacyOrders(req, res) {
  const filter = {};
  if (req.user.role === 'patient') {
    const patient = await Patient.findOne({ userId: req.user._id });
    if (!patient) return res.json({ orders: [] });
    filter.patientId = patient._id;
  } else if (![...ADMIN_ROLES, 'pharmacy_staff'].includes(req.user.role)) {
    return res.status(403).json({ message: 'Forbidden' });
  }

  const orders = await PharmacyOrder.find(filter)
    .populate('patientId', 'fullName phone email userId')
    .sort({ createdAt: -1 });
  res.json({ orders });
}

export async function updatePharmacyOrder(req, res) {
  const order = await PharmacyOrder.findById(req.params.id).populate('patientId');
  if (!order) return res.status(404).json({ message: 'Order not found' });

  const { status, prescriptionVerified } = req.body;
  if (prescriptionVerified !== undefined) {
    order.prescriptionVerified = Boolean(prescriptionVerified);
    order.verifiedBy = req.user._id;
    if (order.prescriptionVerified && order.status === 'pending') {
      order.status = 'verified';
    }
  }
  if (status) {
    if (['processing', 'shipped', 'delivered'].includes(status) && order.requiresPrescription && !order.prescriptionVerified) {
      return res.status(400).json({ message: 'Verify patient prescription before processing or dispatching order' });
    }
    order.status = status;
  }
  await order.save();

  if (order.patientId?.userId) {
    await notifyUser({
      userId: order.patientId.userId,
      title: 'Pharmacy Order Updated',
      message: `Your pharmacy order ${order.orderCode} is now ${order.status}.`,
      type: 'pharmacy',
      entityType: 'pharmacy_order',
      entityId: order._id,
    });
  }

  await recordAudit({ req, action: 'PHARMACY_ORDER_UPDATE', resourceType: 'PharmacyOrder', resourceId: order._id });
  res.json({ order });
}

