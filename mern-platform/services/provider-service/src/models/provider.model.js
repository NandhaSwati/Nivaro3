const mongoose = require('mongoose');

const ProviderSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, required: true },
    name: { type: String, required: true },
    serviceType: { type: String, required: true },
    hourlyRate: { type: Number, required: true },
    description: { type: String },
    rating: { type: Number, default: 0 },
    reviews: { type: Number, default: 0 }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Provider', ProviderSchema);
