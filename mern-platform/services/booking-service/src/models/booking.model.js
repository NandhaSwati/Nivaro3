const mongoose = require('mongoose');

const BookingSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, required: true },
    helperId: { type: mongoose.Schema.Types.ObjectId, required: true },
    serviceType: { type: String, required: true },
    scheduleType: { type: String, enum: ['ASAP', 'Scheduled'], default: 'ASAP' },
    scheduledAt: { type: Date },
    status: { type: String, enum: ['pending', 'completed', 'cancelled'], default: 'pending' },
    total: { type: Number, default: 0 }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Booking', BookingSchema);
