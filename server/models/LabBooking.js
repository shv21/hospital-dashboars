import mongoose from 'mongoose';

const labBookingSchema = new mongoose.Schema(
  {
    bookingCode: { type: String, required: true, unique: true, index: true },
    patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true, index: true },
    testId: { type: mongoose.Schema.Types.ObjectId, ref: 'DiagnosticTest', required: true },
    testName: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    preferredDate: { type: String, required: true },
    preferredSlot: { type: String, default: '09:00 AM - 11:00 AM' },
    collectionType: { type: String, enum: ['lab_visit', 'home_collection'], default: 'lab_visit' },
    address: { type: String, default: '' },
    assignedStaffId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'sample_collected', 'processing', 'report_ready', 'cancelled'],
      default: 'pending',
      index: true,
    },
    paymentStatus: { type: String, enum: ['pending', 'paid', 'refunded'], default: 'pending' },
    notes: { type: String, default: '' },
    isDemoData: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.model('LabBooking', labBookingSchema);

