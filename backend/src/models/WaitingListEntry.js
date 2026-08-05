import mongoose from 'mongoose';

const waitingListEntrySchema = new mongoose.Schema(
  {
    patient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    slot: { type: mongoose.Schema.Types.ObjectId, ref: 'Slot', default: null },
    preferredDate: { type: Date, default: null },
    status: { type: String, enum: ['waiting', 'notified', 'expired', 'booked', 'cancelled'], default: 'waiting' },
    notifiedAt: { type: Date, default: null },
    offerExpiresAt: { type: Date, default: null }
  },
  { timestamps: true }
);

waitingListEntrySchema.index({ doctor: 1, slot: 1, status: 1, createdAt: 1 });
waitingListEntrySchema.index(
  { patient: 1, slot: 1 },
  { unique: true, partialFilterExpression: { status: { $in: ['waiting', 'notified'] } } }
);

export default mongoose.model('WaitingListEntry', waitingListEntrySchema);
