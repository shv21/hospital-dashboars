import mongoose from 'mongoose';

const organizationSettingSchema = new mongoose.Schema(
  {
    key: { type: String, unique: true, default: 'default' },
    organizationName: { type: String, default: 'New Tech Solutions India Limited' },
    phone: { type: String, default: '+91-8770493017' },
    email: { type: String, default: 'newtechsolutioncg@gmail.com' },
    address: {
      type: String,
      default: 'Narayan Mandir Ke Samne, RK Complex First Floor, Main Road Dantewada, Chhattisgarh - 494449',
    },
    operatingHours: { type: String, default: '09:00 AM - 09:00 PM' },
    razorpayTestMode: { type: Boolean, default: true },
    notifications: {
      emailEnabled: { type: Boolean, default: true },
      smsEnabled: { type: Boolean, default: false },
      whatsappEnabled: { type: Boolean, default: false },
    },
    dpdpRetentionDays: { type: Number, default: 1825 },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true }
);

export default mongoose.model('OrganizationSetting', organizationSettingSchema);

