import mongoose from 'mongoose';

const serviceSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    durationMinutes: { type: Number, required: true, min: 5, max: 480 },
    price: { type: Number, min: 0, default: 0 },
    isActive: { type: Boolean, default: true }
  },
  { _id: true }
);

const doctorProfileSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    specialties: [{ type: String, required: true, trim: true, index: true }],
    services: { type: [serviceSchema], default: [] },
    bio: { type: String, trim: true, maxlength: 1500 },
    clinicName: { type: String, trim: true },
    clinicAddress: { type: String, trim: true },
    timezone: { type: String, default: 'Asia/Kolkata' }
  },
  { timestamps: true }
);

doctorProfileSchema.index({ specialties: 1, user: 1 });

export default mongoose.model('DoctorProfile', doctorProfileSchema);
