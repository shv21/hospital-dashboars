import mongoose from 'mongoose';

const diagnosticTestSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true, index: true },
    description: { type: String, default: '' },
    price: { type: Number, required: true, min: 0 },
    preparationInstructions: { type: String, default: 'No special preparation required.' },
    sampleType: { type: String, default: 'Blood' },
    homeCollectionAvailable: { type: Boolean, default: true },
    turnaroundTime: { type: String, default: '24 Hours' },
    isActive: { type: Boolean, default: true, index: true },
    isDemoData: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.model('DiagnosticTest', diagnosticTestSchema);

