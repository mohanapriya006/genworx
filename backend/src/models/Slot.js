import mongoose from 'mongoose';

const slotSchema = new mongoose.Schema(
  {
    doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    serviceId: { type: mongoose.Schema.Types.ObjectId, required: true },
    startAt: { type: Date, required: true, index: true },
    endAt: { type: Date, required: true },
    status: { type: String, enum: ['open', 'booked', 'blocked', 'expired'], default: 'open', index: true },
    appointment: { type: mongoose.Schema.Types.ObjectId, ref: 'Appointment', default: null }
  },
  { timestamps: true }
);

slotSchema.pre('validate', function validateTimeRange() {
  if (this.startAt && this.endAt && this.endAt <= this.startAt) {
    throw new Error('A slot end time must be after its start time.');
  }
});

// Prevents duplicate starting times for the same doctor. Route logic will later
// also prevent partially overlapping time ranges.
slotSchema.index({ doctor: 1, startAt: 1 }, { unique: true });
slotSchema.index({ status: 1, startAt: 1, doctor: 1 });

export default mongoose.model('Slot', slotSchema);
