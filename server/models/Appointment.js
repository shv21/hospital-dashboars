import mongoose from 'mongoose';

const chatMessageSchema = new mongoose.Schema(
  {
    senderId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    senderName: { type: String, required: true },
    senderRole: { type: String, required: true },
    text: { type: String, required: true, maxlength: 2000 },
    timestamp: { type: Date, default: Date.now },
  },
  { _id: true }
);

const appointmentSchema = new mongoose.Schema(
  {
    appointmentCode: { type: String, required: true, unique: true, index: true },
    patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true, index: true },
    doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true, index: true },
    consultationType: { type: String, enum: ['video', 'audio', 'in_clinic'], default: 'video' },
    date: { type: String, required: true, index: true }, // YYYY-MM-DD
    timeSlot: { type: String, required: true }, // HH:mm
    reason: { type: String, required: true, trim: true, maxlength: 1000 },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'completed', 'cancelled', 'rescheduled', 'no_show'],
      default: 'pending',
      index: true,
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'paid', 'refunded', 'not_required'],
      default: 'pending',
    },
    feeAmount: { type: Number, required: true, min: 0 },
    consultationNotes: { type: String, default: '' },
    roomId: { type: String, required: true },
    chatMessages: { type: [chatMessageSchema], default: [] },
    isDemoData: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// Prevent double booking a doctor at the same date & timeSlot for active bookings
appointmentSchema.index(
  { doctorId: 1, date: 1, timeSlot: 1 },
  {
    unique: true,
    partialFilterExpression: {
      status: { $in: ['pending', 'confirmed', 'rescheduled'] },
    },
  }
);

export default mongoose.model('Appointment', appointmentSchema);

