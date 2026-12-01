import mongoose from 'mongoose';

const equipmentRentalSchema = new mongoose.Schema(
  {
    requestCode: { type: String, required: true, unique: true, index: true },
    equipmentId: { type: mongoose.Schema.Types.ObjectId, ref: 'MedicalEquipment', required: true },
    equipmentName: { type: String, required: true },
    patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true, index: true },
    orderType: { type: String, enum: ['purchase', 'rental'], required: true, index: true },
    rentalPlan: { type: String, enum: ['daily', 'weekly', 'monthly', 'none'], default: 'none' },
    durationCount: { type: Number, default: 1, min: 1 },
    quantity: { type: Number, default: 1, min: 1 },
    startDate: { type: String, default: '' },
    endDate: { type: String, default: '' },
    totalAmount: { type: Number, required: true, min: 0 },
    deliveryAddress: { type: String, required: true },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'shipped', 'delivered', 'active', 'returned', 'cancelled'],
      default: 'pending',
      index: true,
    },
    paymentStatus: { type: String, enum: ['pending', 'paid', 'refunded'], default: 'pending' },
    isDemoData: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.model('EquipmentRental', equipmentRentalSchema);

