import mongoose from 'mongoose';

const homeCareRequestSchema = new mongoose.Schema(
  {
    requestCode: { type: String, required: true, unique: true, index: true },
    patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true, index: true },
    serviceType: { type: String, required: true, trim: true },
    requiredDate: { type: String, required: true },
    preferredTime: { type: String, default: '10:00 AM' },
    address: { type: String, required: true },
    patientConditionNotes: { type: String, default: '' },
    assignedStaffId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    feeAmount: { type: Number, default: 800, min: 0 },
    status: {
      type: String,
      enum: ['pending', 'assigned', 'in_progress', 'completed', 'cancelled'],
      default: 'pending',
      index: true,
    },
    paymentStatus: { type: String, enum: ['pending', 'paid', 'refunded'], default: 'pending' },
    isDemoData: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.model('HomeCareRequest', homeCareRequestSchema);

