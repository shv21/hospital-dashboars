import mongoose from 'mongoose';

const labReportSchema = new mongoose.Schema(
  {
    bookingId: { type: mongoose.Schema.Types.ObjectId, ref: 'LabBooking', required: true, unique: true, index: true },
    patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true, index: true },
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true },
    summary: { type: String, default: '' },
    fileKey: { type: String, required: true },
    originalName: { type: String, default: 'report.pdf' },
    mimeType: { type: String, default: 'application/pdf' },
  },
  { timestamps: true }
);

export default mongoose.model('LabReport', labReportSchema);

