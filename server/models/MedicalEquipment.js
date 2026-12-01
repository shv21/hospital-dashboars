import mongoose from 'mongoose';

const medicalEquipmentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, index: true },
    category: { type: String, default: 'Patient Care', trim: true },
    description: { type: String, default: '' },
    image: { type: String, default: '' },
    purchasePrice: { type: Number, default: 0, min: 0 },
    dailyRentalPrice: { type: Number, default: 0, min: 0 },
    weeklyRentalPrice: { type: Number, default: 0, min: 0 },
    monthlyRentalPrice: { type: Number, default: 0, min: 0 },
    stockQuantity: { type: Number, default: 0, min: 0 },
    rentalStockQuantity: { type: Number, default: 0, min: 0 },
    availableForSale: { type: Boolean, default: true },
    availableForRental: { type: Boolean, default: true },
    condition: { type: String, enum: ['New', 'Sanitized Refurbished', 'Good'], default: 'New' },
    isActive: { type: Boolean, default: true, index: true },
    isDemoData: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.model('MedicalEquipment', medicalEquipmentSchema);

