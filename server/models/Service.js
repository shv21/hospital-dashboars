import mongoose from 'mongoose';

const serviceSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true },
    description: { type: String, required: true },
    category: {
      type: String,
      enum: [
        'online_consultation',
        'diagnostic_test',
        'equipment_sale',
        'equipment_rental',
        'home_care',
        'corporate_package',
        'pharmacy',
      ],
      required: true,
      index: true,
    },
    image: { type: String, default: '' },
    price: { type: Number, required: true, min: 0 },
    durationMinutes: { type: Number, default: 30 },
    availabilityText: { type: String, default: '09:00 AM - 09:00 PM' },
    bookingRequirements: { type: String, default: '' },
    isActive: { type: Boolean, default: true, index: true },
    isDemoData: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.model('Service', serviceSchema);

