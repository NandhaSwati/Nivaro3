const mongoose = require('mongoose')
const { Schema } = mongoose

const BookingSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, required: true, ref: 'User' },
  serviceId: { type: Schema.Types.ObjectId, required: true },
  serviceName: { type: String, required: true },
  scheduleType: { type: String, required: true, enum: ['immediate', 'scheduled'] },
  scheduledTime: { type: Date },
  bookingStatus: { type: String, required: true, enum: ['Pending', 'Confirmed', 'Completed', 'Cancelled'], default: 'Pending' },
  totalCost: { type: Number, required: true, default: 0 },
  createdAt: { type: Date, required: true, default: Date.now }
})

module.exports = mongoose.model('Booking', BookingSchema)
