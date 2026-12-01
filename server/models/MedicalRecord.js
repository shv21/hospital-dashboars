import mongoose from 'mongoose';

const medicalRecordSchema = new mongoose.Schema(
  {
    patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true, index: true },
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    category: {
      type: String,
      enum: ['prescription', 'lab_report', 'consultation_note', 'uploaded_document', 'receipt'],
      default: 'uploaded_document',
      index: true,
    },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    fileKey: { type: String, required: true },
    originalName: { type: String, default: 'document' },
    mimeType: { type: String, default: 'application/octet-stream' },
  },
  { timestamps: true }
);

export default mongoose.model('MedicalRecord', medicalRecordSchema);

