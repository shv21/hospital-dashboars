import mongoose from 'mongoose';

const medicineSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, index: true },
    brand: { type: String, default: '', trim: true },
    composition: { type: String, default: '', trim: true },
    strength: { type: String, default: '', trim: true },
    category: { type: String, required: true, trim: true, index: true },
    price: { type: Number, required: true, min: 0 },
    stockQuantity: { type: Number, required: true, min: 0, default: 0 },
    lowStockThreshold: { type: Number, default: 15 },
    expiryDate: { type: Date, required: true },
    supplierName: { type: String, default: '' },
    supplierContact: { type: String, default: '' },
    requiresPrescription: { type: Boolean, default: false },
    description: { type: String, default: '' },
    image: { type: String, default: '' },
    isActive: { type: Boolean, default: true, index: true },
    isDemoData: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.model('Medicine', medicineSchema);

