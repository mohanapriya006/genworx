import mongoose from 'mongoose';

const appointmentSchema = new mongoose.Schema(
  {
    patient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    slot: { type: mongoose.Schema.Types.ObjectId, ref: 'Slot', required: true, index: true },
    serviceSnapshot: {
      name: { type: String, required: true },
      durationMinutes: { type: Number, required: true, min: 1 },
      price: { type: Number, min: 0, default: 0 }
    },
    status: { type: String, enum: ['booked', 'completed', 'cancelled'], default: 'booked', index: true },
    cancelledBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    cancellationReason: { type: String, trim: true, maxlength: 500 },
    completedAt: { type: Date, default: null }
  },
  { timestamps: true }
);

// Multiple historical records are allowed per slot, but only one can be booked.
appointmentSchema.index(
  { slot: 1 },
  { unique: true, partialFilterExpression: { status: 'booked' } }
);
appointmentSchema.index({ patient: 1, status: 1, createdAt: -1 });
appointmentSchema.index({ doctor: 1, status: 1, createdAt: -1 });

export default mongoose.model('Appointment', appointmentSchema);
