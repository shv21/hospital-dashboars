import mongoose from 'mongoose';

const timeSlotSchema = new mongoose.Schema(
  {
    start: { type: String, required: true },
    end: { type: String, required: true },
  },
  { _id: false }
);

const doctorSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true, index: true },
    fullName: { type: String, required: true, trim: true },
    profileImage: { type: String, default: '' },
    specialization: { type: String, required: true, trim: true, index: true },
    qualifications: { type: String, required: true, trim: true },
    experienceYears: { type: Number, default: 0, min: 0 },
    bio: { type: String, default: '' },
    consultationFee: { type: Number, required: true, min: 0, default: 300 },
    pendingFeeApproval: { type: Number, default: null },
    consultationModes: {
      type: [String],
      enum: ['video', 'audio', 'in_clinic'],
      default: ['video', 'audio'],
    },
    availableDays: {
      type: [String],
      default: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    },
    timeSlots: {
      type: [timeSlotSchema],
      default: [
        { start: '09:00', end: '13:00' },
        { start: '16:00', end: '20:00' },
      ],
    },
    slotDurationMinutes: { type: Number, default: 30, min: 10, max: 120 },
    breaks: { type: [timeSlotSchema], default: [] },
    blockedDates: { type: [String], default: [] },
    accountStatus: {
      type: String,
      enum: ['active', 'inactive', 'pending'],
      default: 'active',
      index: true,
    },
    isDemoData: { type: Boolean, default: false },
  },
  { timestamps: true }
);

doctorSchema.index({ fullName: 'text', specialization: 'text', qualifications: 'text' });

export default mongoose.model('Doctor', doctorSchema);

