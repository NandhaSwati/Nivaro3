const mongoose = require('mongoose');

const PaymentSchema = new mongoose.Schema(
  {
    bookingId: { type: mongoose.Schema.Types.ObjectId, required: true },
    amount: { type: Number, required: true },
    method: { type: String, enum: ['card', 'wallet'], default: 'card' },
    status: { type: String, enum: ['pending', 'completed', 'failed'], default: 'completed' }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Payment', PaymentSchema);
