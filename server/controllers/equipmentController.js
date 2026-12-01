import MedicalEquipment from '../models/MedicalEquipment.js';
import EquipmentRental from '../models/EquipmentRental.js';
import Patient from '../models/Patient.js';
import { ADMIN_ROLES } from '../middleware/auth.js';
import { generateCode } from '../utils/tokens.js';
import { notifyUser } from '../services/notificationService.js';

export async function listEquipment(req, res) {
  const { mode, search, includeInactive } = req.query;
  const filter = {};
  const isAdmin = req.user && ADMIN_ROLES.includes(req.user.role);
  if (!isAdmin || includeInactive !== 'true') filter.isActive = true;
  if (mode === 'sale') filter.availableForSale = true;
  if (mode === 'rental') filter.availableForRental = true;
  if (search) {
    filter.$or = [{ name: new RegExp(search, 'i') }, { category: new RegExp(search, 'i') }];
  }
  const equipment = await MedicalEquipment.find(filter).sort({ createdAt: 1 });
  res.json({ equipment });
}

export async function createEquipment(req, res) {
  const eq = await MedicalEquipment.create(req.body);
  res.status(201).json({ equipment: eq });
}

export async function updateEquipment(req, res) {
  const eq = await MedicalEquipment.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!eq) return res.status(404).json({ message: 'Equipment not found' });
  res.json({ equipment: eq });
}

export async function createEquipmentRequest(req, res) {
  const { equipmentId, orderType, rentalPlan = 'none', durationCount = 1, quantity = 1, startDate, deliveryAddress } = req.body;
  const eq = await MedicalEquipment.findById(equipmentId);
  if (!eq || !eq.isActive) return res.status(404).json({ message: 'Equipment not found' });

  const patient = await Patient.findOne({ userId: req.user._id });
  if (!patient) return res.status(404).json({ message: 'Patient profile not found' });

  let unitTotal = 0;
  if (orderType === 'purchase') {
    if (!eq.availableForSale || eq.stockQuantity < quantity) {
      return res.status(400).json({ message: 'Equipment unavailable for purchase in requested quantity' });
    }
    unitTotal = eq.purchasePrice * quantity;
    eq.stockQuantity -= quantity;
  } else {
    if (!eq.availableForRental || eq.rentalStockQuantity < quantity) {
      return res.status(400).json({ message: 'Equipment unavailable for rental in requested quantity' });
    }
    const planPrice =
      rentalPlan === 'monthly'
        ? eq.monthlyRentalPrice
        : rentalPlan === 'weekly'
          ? eq.weeklyRentalPrice
          : eq.dailyRentalPrice;
    unitTotal = planPrice * Number(durationCount) * Number(quantity);
    eq.rentalStockQuantity -= quantity;
  }
  await eq.save();

  const request = await EquipmentRental.create({
    requestCode: generateCode('EQP'),
    equipmentId: eq._id,
    equipmentName: eq.name,
    patientId: patient._id,
    orderType,
    rentalPlan: orderType === 'rental' ? rentalPlan : 'none',
    durationCount: Number(durationCount || 1),
    quantity: Number(quantity || 1),
    startDate: startDate || new Date().toISOString().slice(0, 10),
    totalAmount: unitTotal,
    deliveryAddress: deliveryAddress || patient.addresses?.[0]?.line1 || 'Dantewada',
  });

  await notifyUser({
    userId: patient.userId,
    title: `Equipment ${orderType === 'rental' ? 'Rental' : 'Purchase'} Requested`,
    message: `Request ${request.requestCode} for ${eq.name} (₹${unitTotal}) submitted.`,
    type: 'equipment',
    entityType: 'equipment',
    entityId: request._id,
  });

  res.status(201).json({ request });
}

export async function listEquipmentRequests(req, res) {
  const filter = {};
  if (req.user.role === 'patient') {
    const patient = await Patient.findOne({ userId: req.user._id });
    if (!patient) return res.json({ requests: [] });
    filter.patientId = patient._id;
  } else if (!ADMIN_ROLES.includes(req.user.role)) {
    return res.status(403).json({ message: 'Forbidden' });
  }
  const requests = await EquipmentRental.find(filter)
    .populate('patientId', 'fullName phone email')
    .sort({ createdAt: -1 });
  res.json({ requests });
}

export async function updateEquipmentRequest(req, res) {
  const request = await EquipmentRental.findByIdAndUpdate(
    req.params.id,
    { status: req.body.status },
    { new: true }
  ).populate('patientId');
  if (!request) return res.status(404).json({ message: 'Equipment request not found' });

  if (request.patientId?.userId) {
    await notifyUser({
      userId: request.patientId.userId,
      title: 'Equipment Order Status Updated',
      message: `${request.requestCode} (${request.equipmentName}) is now ${request.status}.`,
      type: 'equipment',
      entityType: 'equipment',
      entityId: request._id,
    });
  }
  res.json({ request });
}

