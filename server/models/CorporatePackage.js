import mongoose from 'mongoose';

const corporatePackageSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    targetAudience: { type: String, enum: ['corporate', 'village', 'family'], default: 'corporate' },
    description: { type: String, required: true },
    inclusions: { type: [String], default: [] },
    pricePerPerson: { type: Number, required: true, min: 0 },
    minGroupSize: { type: Number, default: 10 },
    isActive: { type: Boolean, default: true, index: true },
    isDemoData: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.model('CorporatePackage', corporatePackageSchema);

